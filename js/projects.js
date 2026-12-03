/* =============================================================
   ABOUT YOU
   -------------------------------------------------------------
   The hero stats update on their own every time the page loads:

     Years Experience    this year minus `startedYear` below.
                         Leave it as null and it uses the year of
                         your oldest project instead.
     Projects Completed  how many projects are in the list below.
     Satisfied Clients   how many different `client` names appear
                         in the list below.

   A stat stays hidden until it has something to show.
   ============================================================= */

window.PROFILE = {
  startedYear: null, // e.g. 2022, the year you started designing
};

/* =============================================================
   YOUR PROJECTS
   -------------------------------------------------------------
   EASIEST WAY: open index.html from your computer in Microsoft
   Edge or Google Chrome and click "+ Add project" in the projects
   section. Each card also gets Edit, Delete and move buttons.
   The editor copies your images and download files into the right
   folders and saves this file for you. Those buttons only appear
   on your computer; visitors to the live site never see them.

   Or edit by hand:
   Add one { ... } block per project inside the brackets below.
   Projects show up in the order you list them and are numbered
   automatically (01, 02, 03...).

   While the list is empty, the site shows a "New work is on the
   way" placeholder instead, so it never looks unfinished.

   Fields (only `title` is required):
     title        Project name
     category     Short type, e.g. "3D Product Render"
     year         e.g. "2026"
     client       Who it was for. Each different name counts once
                  toward "Satisfied Clients". Leave it out for
                  personal projects.
     description  One or two sentences about the work
     tags         List of tools/skills, e.g. ['Blender', 'Photoshop']
     link         Live site or case study URL (opens in a new tab)
     image        Screenshot or render, e.g. 'assets/projects/chair.jpg'
                  Put the file in assets/projects/. A 16:10 image
                  works best. Without an image, a styled cover is
                  generated from the title.
     alt          Describe the image (optional)
     video        A short clip that plays on the card, like a
                  turntable or product animation, e.g.
                  'assets/videos/lounge-chair.mp4'. Put the file in
                  assets/videos/. Keep it 5-15 seconds, MP4 and
                  under ~10 MB. It plays silently on a loop while the
                  card is on screen (with a pause button), and the
                  image shows until it starts.
     downloads    Files people can download, like your 3D model or
                  sprites. See DOWNLOADS below.

   Example — copy it into the brackets and fill it in:

   {
     title: 'Lounge Chair',
     category: '3D Product Render',
     year: '2026',
     client: 'Woodline Furniture',
     description: 'Photoreal model and studio renders for a product launch.',
     tags: ['Blender', '3D Modeling', 'Rendering'],
     link: 'https://example.com',
     image: 'assets/projects/lounge-chair.jpg',
     video: 'assets/videos/lounge-chair.mp4',
     downloads: [
       { file: 'assets/downloads/lounge-chair.fbx', label: '3D model' },
       { file: 'assets/downloads/lounge-chair.glb', label: '3D model' }
     ]
   },
   ============================================================= */

/* =============================================================
   DOWNLOADS
   -------------------------------------------------------------
   Put the files in assets/downloads/ and list them in the
   project's `downloads`. The card gets a download button for
   each file, showing its type and size, plus a line saying which
   game engines open it (e.g. "Opens in Unity · Unreal · Godot").

   Each download:
     file     Path to the file. Type the name exactly, capitals
              included, because most web hosts care. For big files
              (over ~100 MB) upload them to Google Drive, itch.io,
              etc. and paste the full link here instead.
     label    What it is, e.g. '3D model' (optional)
     format   Only for .zip files and outside links: the type of
              file inside, e.g. 'png' or 'fbx', so the card can say
              which engines open it.

   HOW TO EXPORT FILES THAT OPEN IN ANY GAME ENGINE

   3D: export from Blender in BOTH of these formats.
     .fbx  File > Export > FBX. Set Path Mode to "Copy" and click
           the box icon next to it so the textures go inside the
           file. Opens in Unity, Unreal, Godot and Blender.
     .glb  File > Export > glTF 2.0, Format "glTF Binary (.glb)".
           Textures go inside automatically. Opens in Unreal,
           Godot and Blender. Unity needs the free glTFast package
           for this one, which is why you include the .fbx too.
     Before exporting a still model, select it and press Ctrl+A >
     All Transforms, and model at real size (1 unit = 1 meter),
     so it doesn't arrive tiny, huge or rotated.

   2D: export PNG with a transparent background. For animations
     make a sprite sheet: every frame the same size, in a grid with
     no gaps, and put the frame size in the label, e.g.
     'Sprite sheet, 64x64 frames', so people can slice it.
     Several images? Zip them and add format: 'png'.
   ============================================================= */

window.PROJECTS = [
  {
    title: 'Scythe',
    category: '3D Model',
    year: '2026',
    description: 'scythe that can kill a dog hahah',
    image: 'assets/projects/scythe.png',
    downloads: [
      { file: 'assets/downloads/scythe.fbx', label: '3D model' }
    ]
  },

  {
    title: 'bahay ni lolo',
    category: '3D Model',
    year: '2026',
    description: 'bay sa lolo ni dodot nga daplin sa basakan',
    image: 'assets/projects/bahay-ni-lolo.png',
    downloads: [
      { file: 'assets/downloads/bahay-kubo.fbx', label: '3D model' }
    ]
  },

  {
    title: 'MANANANGAL',
    category: '3D Model',
    year: '2026',
    description: 'it can eat your stomach whole',
    image: 'assets/projects/mananangal.png',
    alt: 'a low poly mananangal',
    downloads: [
      { file: 'assets/downloads/mananggal.fbx', label: '3D model' }
    ]
  },

  {
    title: 'tikbalang',
    category: '3D Model',
    year: '2026',
    description: 'a monster here in ph that look like a horse but in human form',
    image: 'assets/projects/tikbalang.png',
    alt: 'a low poly human horse alyas tikbalang',
    downloads: [
      { file: 'assets/downloads/tikbalang.fbx', label: '3D model' }
    ]
  },

  {
    title: 'KAPRE',
    category: '3D Model',
    year: '2026',
    description: 'giant nga halimaw nga cgeg sigarilyo og dakong laras sa kahoy',
    image: 'assets/projects/kapre.png',
    alt: 'a low poly kapre',
    downloads: [
      { file: 'assets/downloads/kapre.fbx', label: '3D model' }
    ]
  },

  {
    title: 'White Lady',
    category: '3D Model',
    year: '2026',
    description: 'the one that souls is not satified why she died',
    image: 'assets/projects/white-lady.png',
    alt: 'a low poly ph methodology white lady',
    downloads: [
      { file: 'assets/downloads/white-ladyfbx.fbx', label: '3D model' }
    ]
  },

  {
    title: 'DODOT',
    category: '3D Model',
    year: '2026',
    description: 'a main character of our wip game',
    image: 'assets/projects/dodot.png',
    alt: 'a low poly main character of our game',
    downloads: [
      { file: 'assets/downloads/main-character.fbx', label: '3D model' }
    ]
  },

  {
    title: 'duwende',
    category: '3D Model',
    year: '2026',
    description: 'a small creature that can be dangerous to play with',
    image: 'assets/projects/duwende.png',
    alt: 'a low poly duwende',
    downloads: [
      { file: 'assets/downloads/duwende.fbx', label: '3D model' }
    ]
  },

  {
    title: 'BERES BUS',
    category: '3D Model',
    year: '2026',
    description: 'a first location of DODOT',
    image: 'assets/projects/beres-bus.png',
    alt: 'a semi low poly bus in the game',
    downloads: [
      { file: 'assets/downloads/beres-bus.fbx', label: '3D model' }
    ]
  },

  {
    title: 'haunted house',
    category: '3D Model',
    year: '2026',
    description: 'a creepy house for the game',
    image: 'assets/projects/haunted-house.png',
    alt: 'a low poly haunted house',
    downloads: [
      { file: 'assets/downloads/haunted-bahay-na-bato.fbx', label: '3D model' }
    ]
  },

  {
    title: 'face sculpture',
    category: '3D Model',
    year: '2026',
    description: 'face sculpting',
    image: 'assets/projects/face-sculpture.png',
    alt: 'a human face'
  },

  {
    title: 'mentalhealth',
    category: 'illutration',
    year: '2026',
    description: 'my own version of having thoughts that i dont want other to see what my hidden problem',
    tags: ['krita'],
    image: 'assets/projects/mentalhealth.png',
    alt: 'a psychological ilustration that emphasize that not all have an happy face is alright'
  },

  {
    title: 'my comic',
    category: 'illustration asset',
    year: '2026',
    description: 'a comic that emphasize that not all problem you can face it or you are always ready to face it sometimes it will comes to you that you are not realize that it already hit you',
    tags: ['krita'],
    image: 'assets/projects/my-comic.png',
    alt: 'a colored comic'
  },

  {
    title: 'comic w/o color',
    category: 'illustration asset',
    year: '2026',
    description: 'a non-colored version',
    tags: ['krita'],
    image: 'assets/projects/comic-w-o-color.png',
    alt: 'w/ot colored version'
  },

  {
    title: 'The Cronica animation',
    category: '2d animation',
    year: '2026',
    description: 'a cronica organization animation in my own creation',
    tags: ['blender'],
    video: 'assets/videos/the-cronica-animation-2.mp4'
  },

  {
    title: 'a walking mechanical robots',
    category: '3D Animation',
    year: '2026',
    description: 'a walking mechanical robot',
    tags: ['blender'],
    video: 'assets/videos/a-walking-mechanical-robots.mkv'
  },

  {
    title: 'a WIP spider',
    category: '3D Animation',
    year: '2026',
    description: 'a not yet done spider',
    tags: ['blender'],
    video: 'assets/videos/a-wip-spider.mkv'
  },

  {
    title: 'the comic animation',
    category: '2d Animation',
    year: '2026',
    video: 'assets/videos/the-comic-animation.mp4'
  }
];
