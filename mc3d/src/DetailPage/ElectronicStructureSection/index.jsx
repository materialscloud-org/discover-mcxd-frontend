import { useEffect, useState, useMemo } from "react";
import { Container, Row, Col } from "react-bootstrap";
import FermiVisualiserReact from "./FermiSurface";
import DhvaPlot from "./DhvaPlot";

import { buildBandColorMap, keepBandsNearFermi } from "./getColor";
import { parseBXSF } from "brillouinzone-visualizer";

import { McloudSpinner } from "mc-react-library";

import { WarningBoxOtherMethod } from "../../common/WarningBox";

import { loadXY } from "../../common/aiidaRestApiUtils";
import { loadDhva } from "../../common/MCrestApiUtils";

// we do some hardcoding here while its a demo; TODO - cleanup
// TODO - this fully rerenders when switching methodology (this is a free place for performance gains)
// Perhaps switching page structure is a nice way to avoid this.

const fermiMethod = "pbesol-v1";

const S3_ROOT_URL =
  "https://rgw.cscs.ch/matcloud:mc-discover-mcxd-public/mc3d/pbesol-v1_fermisurf/dev";

export default function ElectronicStructureSection({ params }) {
  const { id, method } = params;

  // Fermi surface states
  const [fermisurfaceData, setFermisurfaceData] = useState(null);
  const [bxsfText, setBxsfText] = useState(null);
  const [fermiLoading, setFermiLoading] = useState(true);
  const [fermiError, setFermiError] = useState(null);

  // DHVA states
  const [dhvaData, setDhvaData] = useState(null);
  const [dhvaLoading, setDhvaLoading] = useState(true);
  const [dhvaError, setDhvaError] = useState(null);

  // Fetch Fermi surface data
  useEffect(() => {
    if (!id || !method) return;

    const fetchFermi = async () => {
      setFermiLoading(true);
      setFermiError(null);

      try {
        const response = await fetch(`${S3_ROOT_URL}/${id}.bxsf`);
        if (!response.ok) throw new Error(`File not found: ${response.status}`);
        const text = await response.text();
        setBxsfText(text);
        setFermisurfaceData(keepBandsNearFermi(parseBXSF(text)));
      } catch (err) {
        console.error(err);
        setFermiError(err.message);
      } finally {
        setFermiLoading(false);
      }
    };

    fetchFermi();
  }, [id, method]);

  // Fetch DHVA data
  useEffect(() => {
    if (!id || !method) return;

    const fetchDhva = async () => {
      setDhvaLoading(true);
      setDhvaError(null);

      try {
        // 1. Load base DHVA metadata
        const baseData = await loadDhva("pbesol-v1", id);

        // 2. For each Fermi level and skeaf_workchain, fetch the frequency arrays
        const enrichWorkchains = (workchains) =>
          Promise.all(
            workchains.map(async (wc) => {
              const enrichedBands = await Promise.all(
                wc.bands.map(async (band) => {
                  const xyData = await loadXY(
                    "pbesol-v1-fermisurf",
                    band.frequency_arraydata_uuid,
                  );
                  return { ...band, xyData };
                }),
              );
              return { ...wc, bands: enrichedBands };
            }),
          );

        // one dataset per Fermi shift, as DhvaPlot expects
        setDhvaData(
          await Promise.all(
            baseData.fermi_levels.map(async (level) => ({
              fermiShift: Math.round(level.shift_eV * 1000), // meV
              data: {
                skeaf_workchains: await enrichWorkchains(
                  level.skeaf_workchains,
                ),
              },
            })),
          ),
        );
      } catch (err) {
        console.error(err);
        setDhvaError(err.message || "Failed to fetch DHVA data");
      } finally {
        setDhvaLoading(false);
      }
    };

    fetchDhva();
  }, [id, method]);

  // Combined loading and error state
  const loading = fermiLoading || dhvaLoading;
  const error = fermiError || dhvaError;

  // Compute shared color map once both datasets are loaded
  const bandColorMap = useMemo(() => {
    if (!dhvaData || !fermisurfaceData) return {};
    const allWorkchains = dhvaData.flatMap((d) => d.data.skeaf_workchains);
    return buildBandColorMap(
      { skeaf_workchains: allWorkchains },
      fermisurfaceData,
    );
  }, [dhvaData, fermisurfaceData]);

  if (loading)
    return (
      <>
        <div className="section-heading">Electronic structure</div>

        <Row>
          <div style={{ width: "150px", padding: "40px", margin: "0 auto" }}>
            <McloudSpinner />
          </div>
        </Row>
      </>
    );
  if (error) return <></>;

  return (
    <div>
      <div className="section-heading">Electronic structure</div>

      {method !== fermiMethod && (
        <WarningBoxOtherMethod method={fermiMethod} id={id} />
      )}

      <Container fluid className="section-container">
        <Row>
          {fermisurfaceData && (
            <Col md={5}>
              <FermiVisualiserReact
                data={fermisurfaceData}
                bxsfText={bxsfText}
                filename={`${id}.bxsf`}
                bandColorMap={bandColorMap}
              />
            </Col>
          )}
          {dhvaData && (
            <Col md={7}>
              <DhvaPlot datasets={dhvaData} bandColorMap={bandColorMap} />
            </Col>
          )}
        </Row>
      </Container>
    </div>
  );
}
