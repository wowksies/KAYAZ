// On software renderers even one full-screen shader frame can stall navigation.
// Both components have CSS/SVG fallbacks that can keep playing in that case.
export function hardwareContext(canvas, options) {
  const gl=canvas?.getContext('webgl2',{...options,failIfMajorPerformanceCaveat:true});
  if (!gl) return null;
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  if (ext && /SwiftShader|llvmpipe|Software Rasterizer/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))) {
    return null;
  }
  return gl;
}
