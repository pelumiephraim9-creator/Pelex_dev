const ASSETS = new Set([
  "cadcraft/cadcraft-web-a91fdcd993cc5580_bg.wasm",
  "craft-anything/craft-anything-web-e374ff1db17de5f2_bg.wasm",
  "deckcraft/deckcraft-web-f863e8c546b80fd1_bg.wasm",
  "designcraft/designcraft-web-6fe2a088b8a9125b_bg.wasm",
  "effectcraft/effectcraft_web_bg.wasm",
  "figcraft/figcraft-web-f987f34d74d47a59_bg.wasm",
  "gridcraft/gridcraft-web-fdc723373f2aa0d8_bg.wasm",
  "lightcraft/lightcraft_web_bg.wasm",
  "materialcraft/materialcraft-web-f0e3f75f9ac4c726_bg.wasm",
  "pdfcraft/pdfcraft-web-dbf16682ba914f2f_bg.wasm",
  "photocraft/photocraft-web-boot-f1b57f4718fcff8_bg.wasm",
  "pdfcraft/pdfcraft-ocr-worker-b363fe94bbdd0923_bg.wasm",
  "soundcraft/soundcraft-web-1a7ddbf5e69df875_bg.wasm",
  "texturecraft/texturecraft-web-44b3e3b6a536dac4_bg.wasm",
  "vectorcraft/vectorcraft-web-80ef79e0b9e423a1_bg.wasm",
  "wordcraft/wordcraft-web-bc9cdbc0b42827ee_bg.wasm"
]);

export async function onRequest({ params }) {
  const key = String(params.app || "") + "/" + String(params.file || "");
  if (!ASSETS.has(key)) {
    return new Response("ArtCraft asset not found", { status: 404 });
  }

  // The official, checksum-verified WASM bundles are uploaded to the ArtCraft R2
  // bucket and exposed on this hostname. Do not proxy GitHub source pages here:
  // a missing GitHub object can return HTML, which breaks WebAssembly compilation.
  const upstream = "https://artcraft-assets.pelex.tech/artcraft-wasm/" +
    key.split("/").map(encodeURIComponent).join("/");

  let response;
  try {
    response = await fetch(upstream, { headers: { "Accept": "application/wasm, application/octet-stream" } });
  } catch (error) {
    return new Response("ArtCraft WASM storage unavailable", { status: 502 });
  }

  if (!response.ok || !response.body) {
    return new Response("ArtCraft WASM asset unavailable (" + response.status + ")", { status: response.status === 404 ? 404 : 502 });
  }

  const headers = new Headers();
  headers.set("Content-Type", "application/wasm");
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(response.body, { status: 200, headers });
}
