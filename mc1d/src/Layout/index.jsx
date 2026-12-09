import { Container } from "react-bootstrap";

import MaterialsCloudHeader from "mc-react-header";

import {
  TitleAndLogo,
  TableOfContents,
  TableOfContentsMenu,
} from "@mcxd/shared";

// shortcut: reuses the MC2D logo, swap in an MC1D one when it exists.
import Mc2dLogo from "../assets/mc2d.png";

export default function PageLayout({
  children,
  breadcrumbs = [],
  tocRegistry = null,
}) {
  const defaultBreadcrumbs = [
    {
      name: "Discover",
      link: "https://www.materialscloud.org/discover",
    },
    {
      name: "Materials Cloud One-Dimensional Structure Database",
      link: `${import.meta.env.BASE_URL}`,
    },
  ];

  // make last breadcrumb non-hyperlinked.
  const mergedBreadcrumbs = [...defaultBreadcrumbs, ...breadcrumbs].map(
    (crumb, index, arr) => ({
      ...crumb,
      link: index === arr.length - 1 ? null : crumb.link,
    }),
  );

  return (
    <>
      <MaterialsCloudHeader
        activeSection="discover"
        breadcrumbsPath={mergedBreadcrumbs}
      />
      <Container fluid="xxl">
        <TitleAndLogo
          titleString="Materials Cloud One-Dimensional Structure Database (MC1D)"
          imgSrc={Mc2dLogo}
          doiIds={["az-b2", "36-nd"]}
        />
        {children}
      </Container>
      {tocRegistry && (
        <>
          <TableOfContents registry={tocRegistry} />
          <TableOfContentsMenu registry={tocRegistry} />
        </>
      )}
    </>
  );
}
