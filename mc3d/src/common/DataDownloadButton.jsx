import Button from "react-bootstrap/Button";

export default function DataDownloadButton({
  data,
  filename = "BlankData.json",
}) {
  const handleDownload = () => {
    // strings (e.g. BXSF text) are saved as-is, anything else as json
    const isText = typeof data === "string";
    const blob = new Blob([isText ? data : JSON.stringify(data, null, 2)], {
      type: isText ? "text/plain" : "application/json",
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <Button
      size="sm"
      style={{ margin: "4px", padding: "2px 7px" }}
      title="Download"
      onClick={handleDownload}
    >
      <span className="bi bi-download" />
    </Button>
  );
}
