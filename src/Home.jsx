import React, { useRef, useState } from "react";
import { Button, QRCode, Modal, Form, Input, message } from "antd";
import { Download, Share, Camera, ArrowBigLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import profileImg from "./assets/naseer.jpeg";

const Home = () => {
  const divRef = useRef(null);
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState(null);

  const [form] = Form.useForm();

  const [qr, Setqr] = useState({
    value: "",
    icon: "",
    text: "",
  });

  const hasQr = qr.value !== "";

  // DOWNLOAD
  const downloadNow = () => {
    const canvas = divRef.current.querySelector("canvas");
    const dataURL = canvas.toDataURL("image/png");

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "qr-code.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // SHARE
  const shareQr = async () => {
    const captionTextBase = `Check out this QR code${
      qr.text ? " with additional text: " + qr.text : ""
    }`;

    const captionText = qr.value
      ? `${captionTextBase}\n\n${qr.value}`
      : captionTextBase;

    const clipboardText = captionText;

    const canvas = divRef.current?.querySelector("canvas");

    if (navigator.share && canvas) {
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );

      if (blob) {
        const file = new File([blob], "qr-code.png", {
          type: "image/png",
        });

        const shareData = {
          files: [file],
          title: "QR Code",
          text: captionText,
        };

        if (
          !navigator.canShare ||
          navigator.canShare({
            files: [file],
          })
        ) {
          try {
            await navigator.share(shareData);
            return;
          } catch (error) {
            console.error("Share failed:", error);
          }
        }
      }
    }

    try {
      await navigator.clipboard.writeText(clipboardText);

      message.success("URL and text copied to clipboard");
    } catch (error) {
      message.error("Unable to share or copy the QR code.");

      console.error("Clipboard error:", error);
    }
  };

  // GENERATE QR
  const generateQr = (values) => {
    setOpen(false);

    form.resetFields();
    setLogo(null);

    const finalValue = `${values.url}#text=${encodeURIComponent(values.text || "")}`;

    Setqr({
      value: finalValue,
      text: values.text || "",
      icon: "",
    });

    if (logo) {
      const reader = new FileReader();

      reader.onload = (e) => {
        Setqr({
          value: finalValue,
          text: values.text || "",
          icon: e.target.result,
        });
      };

      reader.readAsDataURL(logo);
    }
  };

  return (
    <div
      className="min-h-screen py-12 px-4 flex flex-col items-center justify-between bg-cover bg-center"
      style={{
        backgroundImage:
          "url(https://images.unsplash.com/photo-1464618663641-bbdd760ae84a?w=900&auto=format&fit=crop&q=60)",
      }}
    >
      {/* MAIN CARD */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-2xl bg-white/10 backdrop-blur-md rounded-3xl p-6 shadow-2xl">
        {/* PROFILE IMAGE */}
        {!hasQr && (
          <div className="mb-6 flex justify-center">
            <img
              src={profileImg}
              alt="Profile"
              className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-2xl"
            />
          </div>
        )}

        {/* TITLE */}
        <h1 className="text-4xl font-bold mb-12 text-center">
          Generate QR Code
        </h1>

        {/* QR DISPLAY */}
        {hasQr && (
          <div
            ref={divRef}
            className="mb-10 rounded-2xl p-2 sm:p-4 bg-white shadow-xl hover:scale-105 transition-transform duration-300 max-w-full overflow-hidden"
          >
            <QRCode
              value={qr.value}
              size={window.innerWidth < 640 ? 220 : 300}
              icon={qr.icon || undefined}
              bgColor="white"
              color="black"
            />
          </div>
        )}

        {/* BUTTONS */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          <Button
            size="large"
            type="primary"
            className="!h-14 w-full !bg-gradient-to-r from-pink-600 via-orange-500 to-yellow-600 hover:scale-105 transition-transform duration-300 !border-none"
            onClick={() => setOpen(true)}
          >
            {hasQr ? "Edit QR" : "Generate QR"}
          </Button>

          {!hasQr ? (
            <Button
              size="large"
              type="primary"
              icon={<Camera className="w-4 h-4" />}
              className="!h-14 w-full !bg-gradient-to-r from-green-600 via-lime-500 to-emerald-600 hover:scale-105 transition-transform duration-300 !border-none"
              onClick={() => navigate("/scan")}
            >
              Scan QR
            </Button>
          ) : (
            <>
              <Button
                size="large"
                type="primary"
                icon={<Download className="w-4 h-4" />}
                className="!h-14 w-full !bg-gradient-to-r from-violet-600 via-blue-500 to-indigo-600 hover:scale-105 transition-transform duration-300 !border-none"
                onClick={downloadNow}
              >
                Download QR
              </Button>

              <Button
                size="large"
                type="primary"
                icon={<Share className="w-4 h-4" />}
                className="!h-14 w-full !bg-gradient-to-r from-teal-600 via-cyan-500 to-blue-600 hover:scale-105 transition-transform duration-300 !border-none"
                onClick={shareQr}
              >
                Share QR
              </Button>

              <Button
                size="large"
                type="primary"
                icon={<ArrowBigLeft className="w-4 h-4" />}
                className="!h-14 w-full !bg-gradient-to-r from-gray-700 via-gray-500 to-gray-700 hover:from-gray-600 hover:via-gray-400 hover:to-gray-600 hover:scale-105 transition-transform duration-300 !border-none !text-white"
                onClick={() => {
                  Setqr({
                    value: "",
                    icon: "",
                    text: "",
                  });

                  setLogo(null);

                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
              >
                Back
              </Button>
            </>
          )}
        </div>
      </div>

      {/* MODAL */}
      <Modal
        open={open}
        footer={null}
        onCancel={() => {
          setOpen(false);
          setLogo(null);
        }}
      >
        <h1 className="text-lg font-medium mb-4">Generate Your QR</h1>

        <Form form={form} onFinish={generateQr} layout="vertical">
          <Form.Item
            label="URL"
            name="url"
            rules={[{ required: true, type: "url" }]}
          >
            <Input size="large" placeholder="Enter URL" />
          </Form.Item>

          <Form.Item label="Additional Text" name="text">
            <Input size="large" placeholder="Optional text" />
          </Form.Item>

          {/* LOGO */}
          <Form.Item label="Logo">
            <input
              id="logo-upload"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => setLogo(e.target.files[0])}
            />

            <label
              htmlFor="logo-upload"
              className="w-full h-12 px-4 rounded-xl flex items-center justify-center cursor-pointer text-white font-medium bg-gradient-to-r from-pink-600 via-purple-500 to-indigo-600 hover:scale-[1.02] transition-transform duration-300 shadow-lg text-center truncate"
            >
              {logo ? logo.name : "Upload Logo"}
            </label>
          </Form.Item>

          <Button type="primary" htmlType="submit" block>
            Generate
          </Button>
        </Form>
      </Modal>

      {/* FOOTER */}
      <footer className="w-full py-6">
        <p className="text-center text-black-300 text-lg">
          © 2026 Naseerahmed Nadaf
        </p>
      </footer>
    </div>
  );
};

export default Home;
