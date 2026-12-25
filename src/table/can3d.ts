/** decided once at the top of index.html, before the 3D files are asked for */
export const can3d = () => (window as unknown as { can3d?: boolean }).can3d === true
