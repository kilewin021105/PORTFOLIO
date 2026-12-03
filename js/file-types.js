/* File types and the game tools that open them without extra plugins.
   Used by the portfolio (js/main.js) and the editor (js/editor.js). */
window.FILE_TYPES = {
  opensIn: {
    fbx: ['Unity', 'Unreal', 'Godot', 'Blender'],
    obj: ['Unity', 'Unreal', 'Godot', 'Blender'],
    glb: ['Unreal', 'Godot', 'Blender'],
    gltf: ['Unreal', 'Godot', 'Blender'],
    blend: ['Blender'],
    png: ['Unity', 'Unreal', 'Godot', 'GameMaker'],
    jpg: ['Unity', 'Unreal', 'Godot', 'GameMaker'],
    jpeg: ['Unity', 'Unreal', 'Godot', 'GameMaker'],
    tga: ['Unity', 'Unreal', 'Godot']
  },

  engines: ['Unity', 'Unreal', 'Godot', 'GameMaker', 'Blender'],

  // "assets/downloads/Robot.FBX" -> "fbx"; a bare "https://site.com" -> ""
  extension: function (file) {
    var path = String(file).replace(/[?#].*$/, '').replace(/^[a-z][a-z0-9+.-]*:\/\/[^\/]*/i, '');
    var match = /\.([a-z0-9]+)$/i.exec(path.slice(path.lastIndexOf('/') + 1));
    return match ? match[1].toLowerCase() : '';
  },

  formatBytes: function (bytes) {
    if (bytes < 1048576) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    if (bytes < 1073741824) return (bytes / 1048576).toFixed(bytes < 10485760 ? 1 : 0) + ' MB';
    return (bytes / 1073741824).toFixed(1) + ' GB';
  }
};
