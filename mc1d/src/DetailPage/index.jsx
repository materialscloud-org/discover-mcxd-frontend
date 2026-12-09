import React, { useEffect } from "react";

import PageLayout from "../Layout";

import { useParams, useNavigate } from "react-router-dom";

import { formatTitle } from "@mcxd/shared";

import { getSymmetryInfo } from "mc-react-library";

import { CitationBanner } from "@mcxd/shared";

import { useQuery } from "@tanstack/react-query";
import {
  loadMetadata,
  loadDetails,
  loadAiidaAttributes,
  loadDatasetIndex,
} from "../common/restApiUtils";

import "./index.css";
import { McloudSpinner } from "mc-react-library";

import OverviewSection from "./OverviewSection";
import { MC1D_TOC_REGISTRY } from "./tocRegistry";

import { recordVisit } from "../common/recentlyVisited";

async function fetchCompoundData(id) {
  let datasetIndex = await loadDatasetIndex(id);

  let metadata = await loadMetadata(id);
  let details = await loadDetails(id);

  let symmetryInfo = getSymmetryInfo(details.general.space_group_number);

  let structureUuid = details.general.structure_relaxed_uuid;

  let aiidaAttributes = await loadAiidaAttributes(structureUuid);

  return {
    metadata: metadata,
    details: details,
    symmetryInfo: symmetryInfo,
    structureInfo: { aiidaAttributes: aiidaAttributes },
    datasetIndex: datasetIndex,
  };
}

function useCompoundData(id) {
  return useQuery({
    queryKey: ["compound", id],
    queryFn: () => fetchCompoundData(id),
    enabled: !!id,
  });
}

function DetailPage() {
  // for routing
  const navigate = useNavigate();
  const params = useParams(); // Route parameters

  const {
    data: loadedData,
    isPending: loading,
    isError,
  } = useCompoundData(params.id);

  let title = null;
  if (!loading && !isError && loadedData) {
    title = formatTitle(loadedData.details.general.formula, params.id);
  }

  // track recently visited entries for the landing page
  useEffect(() => {
    if (!loadedData?.details) return;
    recordVisit({
      id: params.id,
      formula: loadedData.details.general.formula,
      spacegroup: loadedData.symmetryInfo?.space_group_symbol,
    });
  }, [loadedData, params.id]);

  return (
    <PageLayout
      breadcrumbs={[{ name: params.id, link: null }]}
      tocRegistry={MC1D_TOC_REGISTRY}
    >
      {loading ? (
        <div style={{ width: "150px", padding: "40px", margin: "0 auto" }}>
          <McloudSpinner />
        </div>
      ) : isError ? (
        <div style={{ padding: "40px", margin: "0 auto", textAlign: "center" }}>
          Failed to load data for {params.id}.
        </div>
      ) : (
        <>
          <div className="detail-page-heading">{title}</div>
          <CitationBanner citationKeys={loadedData.details.general.citations} />
          <OverviewSection params={params} loadedData={loadedData} />
        </>
      )}
    </PageLayout>
  );
}

export default DetailPage;
