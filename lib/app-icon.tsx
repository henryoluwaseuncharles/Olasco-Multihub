import { ImageResponse } from "next/og";

export function createAppIcon(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ffffff",
        }}
      >
        <div
          style={{
            width: "76%",
            height: "76%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "28%",
            backgroundColor: "#127a3c",
            color: "#ffffff",
            fontSize: size * 0.53,
            fontWeight: 900,
          }}
        >
          O
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
