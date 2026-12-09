import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BZVisualizer } from "brillouinzone-visualizer/react";
import "brillouinzone-visualizer/style.css";
import { Form, Button, Popover } from "react-bootstrap";
import { HelpButton } from "mc-react-library";

import DataDownloadButton from "../../common/DataDownloadButton.jsx";

import { FERMI_WINDOW } from "./getColor";

// `data` is parsed BXSF (see parseBXSF); bands are labelled "Band <n>".
const bandsPopover = (
  <Popover>
    <Popover.Body>
      Bands are counted from the lowest band obtained through Wannierization,
      and only those near or crossing the Fermi level are shown.
    </Popover.Body>
  </Popover>
);

export default function FermiVisualiserReact({
  data,
  bxsfText,
  filename,
  bandColorMap,
}) {
  const baseEf = data?.fermiEnergy ?? 0;
  const [fermiLevel, setFermiLevel] = useState(baseEf);

  useEffect(() => {
    setFermiLevel(baseEf);
  }, [baseEf]);

  // legend toggles band visibility on the underlying visualiser
  const visRef = useRef(null);
  // runs for each new visualiser instance: clear zone faces, edges stay
  const setVis = useCallback((vis) => {
    visRef.current = vis;
    vis?.setOpacity("bz", 0);
  }, []);
  const [hiddenBands, setHiddenBands] = useState({});
  useEffect(() => setHiddenBands({}), [data]);
  const toggleBand = (i) => {
    const hide = !hiddenBands[i];
    visRef.current?.setVisible(`band:${i}`, !hide);
    setHiddenBands((h) => ({ ...h, [i]: hide }));
  };

  // colour each band like the matching dHvA trace
  const fermiOptions = useMemo(
    () => ({
      colors: data.bands.map(
        (b) => bandColorMap[parseInt(b.field.replace("Band ", ""))],
      ),
    }),
    [data, bandColorMap],
  );

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <div className="subsection-title">Fermi surface</div>
        <div style={{ width: "20px", height: "20px", fontSize: "14px" }}>
          <HelpButton popover={bandsPopover} placement="top" />
        </div>
      </div>

      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
          border: "1px solid #888",
          borderRadius: "4px",
        }}
      >
        <BZVisualizer
          ref={setVis}
          fermi={data}
          energy={fermiLevel}
          fermiOptions={fermiOptions}
          showBVectors
          controls={false}
          clickToInteract={false}
          style={{ width: "100%", height: "100%" }}
        />

        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            padding: "2px",
            zIndex: 10,
            width: "220px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "6px",
              fontSize: "0.85em",
            }}
          >
            <span>
              Fermi level shift: <b>{(fermiLevel - baseEf).toFixed(2)} eV</b>
            </span>
            <Button size="sm" onClick={() => setFermiLevel(baseEf)}>
              reset
            </Button>
          </div>

          <Form.Range
            min={baseEf - FERMI_WINDOW}
            max={baseEf + FERMI_WINDOW}
            step={0.05}
            value={fermiLevel}
            onChange={(e) => setFermiLevel(+e.target.value)}
          />
        </div>

        {/* band legend, same colours as the surfaces and the dHvA traces */}
        <div
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            zIndex: 10,
            fontSize: "0.85em",
            // at most 10 rows (1.5em each), the rest scrolls
            maxHeight: "15em",
            overflowY: "auto",
            paddingRight: "4px",
          }}
        >
          {data.bands.map((b, i) => (
            <button
              type="button"
              key={b.field}
              aria-pressed={!hiddenBands[i]}
              title={`${hiddenBands[i] ? "Show" : "Hide"} ${b.field}`}
              onClick={() => toggleBand(i)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                height: "1.5em",
                border: "none",
                background: "none",
                padding: 0,
                cursor: "pointer",
                opacity: hiddenBands[i] ? 0.4 : 1,
              }}
            >
              <span
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "2px",
                  background: fermiOptions.colors[i],
                }}
              />
              {b.field}
            </button>
          ))}
        </div>

        {bxsfText && (
          <div
            style={{
              position: "absolute",
              bottom: "6px",
              right: "6px",
              zIndex: 10,
            }}
          >
            <DataDownloadButton data={bxsfText} filename={filename} />
          </div>
        )}
      </div>
    </>
  );
}
