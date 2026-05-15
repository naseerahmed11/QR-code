import React, { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useNavigate } from "react-router-dom";
import { Button, Upload, message } from "antd";
import {
  ArrowLeft,
  Upload as UploadIcon,
} from "lucide-react";

const ScanPage = () => {
  const navigate = useNavigate();

  const qrRef = useRef(null);

  const scannedRef = useRef(false);

  // START CAMERA
  useEffect(() => {
    const startScanner = async () => {
      try {
        const qrScanner =
          new Html5Qrcode("qr-reader");

        qrRef.current = qrScanner;

        await qrScanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: {
              width: 250,
              height: 250,
            },
            aspectRatio: 1,
            disableFlip: true,
          },

          // SUCCESS
          async (decodedText) => {
            // PREVENT MULTIPLE SCANS
            if (scannedRef.current) return;

            scannedRef.current = true;

            try {
              await qrScanner.stop();

              await qrScanner.clear();

              navigate("/result", {
                state: {
                  scannedText: decodedText,
                  scannedImage: null,
                },
              });
            } catch (err) {
              console.log(err);
            }
          },

          // IGNORE ERRORS
          () => {}
        );

        // REMOVE DUPLICATE CAMERA
        setTimeout(() => {
          const videos =
            document.querySelectorAll(
              "#qr-reader video"
            );

          videos.forEach(
            (video, index) => {
              if (index > 0) {
                video.style.display =
                  "none";
              }
            }
          );
        }, 500);
      } catch (error) {
        console.error(
          "Camera error:",
          error
        );

        message.error(
          "Unable to access camera. Please allow camera permission."
        );
      }
    };

    startScanner();

    // CLEANUP
    return () => {
      const stopScanner = async () => {
        try {
          if (
            qrRef.current?.isScanning
          ) {
            await qrRef.current.stop();
          }

          if (qrRef.current) {
            await qrRef.current.clear();
          }
        } catch (err) {
          console.log(err);
        }
      };

      stopScanner();
    };
  }, [navigate]);

  // IMAGE UPLOAD SCAN
  const handleFileUpload = async (
    file
  ) => {
    try {
      const scannedImage =
        URL.createObjectURL(file);

      // STOP CAMERA
      if (
        qrRef.current?.isScanning
      ) {
        await qrRef.current.stop();
      }

      const result =
        await qrRef.current.scanFile(
          file,
          true
        );

      navigate("/result", {
        state: {
          scannedText: result,
          scannedImage,
        },
      });
    } catch (error) {
      console.error(
        "QR scan error:",
        error
      );

      message.error(
        "Failed to scan QR code. Please upload a valid QR image."
      );
    }

    return false;
  };

  return (
    <div className="bg-gray-100 min-h-screen px-4 py-8 flex flex-col items-center justify-center">
      
      {/* TITLE */}
      <h1 className="text-4xl font-bold mb-8 text-center">
        Scan QR Code
      </h1>

      {/* CAMERA */}
      <div className="w-full max-w-[350px] mb-8">
        <div id="qr-reader"></div>
      </div>

      {/* IMAGE UPLOAD */}
      <Upload
        accept="image/*"
        beforeUpload={
          handleFileUpload
        }
        showUploadList={false}
        className="mb-6"
      >
        <Button
          size="large"
          type="primary"
          icon={
            <UploadIcon className="w-4 h-4" />
          }
          className="!bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 hover:scale-105 transition-transform duration-300 !border-none"
        >
          Upload QR Code Image
        </Button>
      </Upload>

      <p className="text-gray-600 text-center mb-8">
        Scan using camera or upload a
        QR image
      </p>

      {/* BACK BUTTON */}
      <Button
        size="large"
        type="primary"
        icon={
          <ArrowLeft className="w-4 h-4" />
        }
        onClick={() =>
          navigate("/")
        }
        className="!bg-gradient-to-r from-gray-600 via-gray-500 to-gray-600 hover:scale-105 transition-transform duration-300 !border-none"
      >
        Back to Home
      </Button>
    </div>
  );
};

export default ScanPage;