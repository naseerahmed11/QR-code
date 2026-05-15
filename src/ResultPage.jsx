import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { QRCode, Button } from "antd";
import { ArrowLeft, ExternalLink } from "lucide-react";

const ResultPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const scannedText =
    location.state?.scannedText || "";

  const scannedImage =
    location.state?.scannedImage || null;

  React.useEffect(() => {
    return () => {
      if (scannedImage) URL.revokeObjectURL(scannedImage);
    };
  }, [scannedImage]);

  let urlPart = "";
  let descriptionPart = "";

  const raw = scannedText.split("#text=");

  urlPart = raw[0];

  descriptionPart = raw[1]
    ? decodeURIComponent(raw[1])
    : "";

  const isUrl = /^https?:\/\//.test(urlPart);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-4">

      <h1 className="text-3xl font-bold mb-8">
        Scanned QR
      </h1>

      <div className="bg-white p-4 rounded-xl shadow-lg mb-6">
        {scannedImage ? (
          <img src={scannedImage} width={250} />
        ) : (
          <QRCode value={urlPart} size={250} />
        )}
      </div>

      {isUrl && (
        <Button
          type="primary"
          icon={<ExternalLink />}
          onClick={() => window.open(urlPart, "_blank")}
          className="mb-6 !bg-gradient-to-r from-green-600 via-green-400 to-green-600 hover:from-green-600 hover:via-green-400 hover:to-green-600 hover:scale-105 transition-transform duration-300 !border-none !text-white"
        >
          Open Link
        </Button>
      )}

      <p className="text-center font-bold">
        {descriptionPart}
      </p>

      <Button
        icon={<ArrowLeft />}
        onClick={() => navigate("/")}
        className="mt-6 !bg-gradient-to-r from-gray-600 via-gray-400 to-gray-600 hover:from-gray-600 hover:via-gray-400 hover:to-gray-600 hover:scale-105 transition-transform duration-300 !border-none !text-white"
      >
        Back
      </Button>

    </div>
  );
};

export default ResultPage;