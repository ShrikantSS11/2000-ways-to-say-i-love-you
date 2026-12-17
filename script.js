import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';


/* =========================================
   1. SCENE SETUP
========================================= */

const stage = document.getElementById('flower-stage');
const loading = document.getElementById('loading');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    38,
    1,
    0.1,
    100
);

camera.position.set(0, 0, 9);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;

renderer.toneMappingExposure = 1.2;

renderer.setClearColor(0x000000, 0);

stage.appendChild(renderer.domElement);


/* =========================================
   2. LIGHTING
========================================= */

scene.add(
    new THREE.AmbientLight(0xffe8b0, 2)
);

const sunlight = new THREE.DirectionalLight(
    0xfff0b0,
    3
);

sunlight.position.set(-3, 5, 7);

scene.add(sunlight);

const fillLight = new THREE.PointLight(
    0xffc34d,
    35,
    18
);

fillLight.position.set(4, 2, 5);

scene.add(fillLight);

const rimLight = new THREE.PointLight(
    0xffa52f,
    25,
    15
);

rimLight.position.set(-4, 1, -3);

scene.add(rimLight);


/* =========================================
   3. FLOWER GROUP
========================================= */

const flower = new THREE.Group();

scene.add(flower);


/* =========================================
   4. LOVE MESSAGES - 20 LANGUAGES
========================================= */

const languages = [

    "I LOVE YOU",

    "நான் உன்னை காதலிக்கிறேன்",

    "मैं तुमसे प्यार करता हूँ",

    "Je t'aime",

    "Te amo",

    "Ich liebe dich",

    "Ti amo",

    "愛してる",

    "사랑해",

    "Eu te amo",

    "Я тебя люблю",

    "Ik hou van jou",

    "Seni seviyorum",

    "Mahal kita",

    "Saya cinta kamu",

    "Ana behibak",

    "Kocham cię",

    "Volim te",

    "Es tevi mīlu",

    "Amo-te"

];

const TOTAL_MESSAGES = 2000;


/* =========================================
   5. CREATE LARGE TEXTURE FOR PETALS
========================================= */

function createPetalTexture(message) {

    const canvas = document.createElement('canvas');

    canvas.width = 1024;
    canvas.height = 1024;

    const ctx = canvas.getContext('2d');


    // Yellow sunflower gradient

    const gradient = ctx.createLinearGradient(
        0, 0, 0, 1024
    );

    gradient.addColorStop(0, '#fffac0');

    gradient.addColorStop(0.35, '#ffe66c');

    gradient.addColorStop(0.7, '#ffc72f');

    gradient.addColorStop(1, '#e99b19');

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, 1024, 1024);


    // Petal veins

    ctx.strokeStyle = 'rgba(255,255,255,0.35)';

    ctx.lineWidth = 3;

    for (let i = 0; i < 18; i++) {

        ctx.beginPath();

        ctx.moveTo(512, 1024);

        ctx.quadraticCurveTo(
            i * 65,
            500,
            512,
            0
        );

        ctx.stroke();

    }


    // Large readable message

    ctx.save();

    ctx.translate(512, 512);

    ctx.rotate(-Math.PI / 2);

    ctx.textAlign = 'center';

    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#57270d';

    ctx.shadowColor = 'rgba(255,255,255,0.8)';

    ctx.shadowBlur = 5;

    ctx.font = 'bold 180px Arial, sans-serif';

    ctx.fillText(
        message,
        0,
        0,
        1750
    );

    ctx.restore();


    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

    texture.needsUpdate = true;

    return texture;

}


/* =========================================
   6. CREATE LANGUAGE TEXTURES
========================================= */

const languageTextures = languages.map(
    message => createPetalTexture(message)
);


/* =========================================
   7. PETAL GEOMETRY
========================================= */

function createPetalGeometry(length, width) {

    const geo = new THREE.BufferGeometry();

    const positions = [];

    const uvs = [];

    const indices = [];

    const rows = 48;

    const cols = 24;


    for (let i = 0; i <= rows; i++) {

        const t = i / rows;

        for (let j = 0; j <= cols; j++) {

            const s = (j / cols) * 2 - 1;

            const shape = Math.pow(
                Math.sin(Math.PI * t),
                0.58
            );

            const w = shape * width;

            const x = s * w;

            const y = t * length;

            const z =
                0.16 * Math.sin(Math.PI * t) *
                (1 - s * s)
                + 0.08 * s * s * t;

            positions.push(x, y, z);

            uvs.push(
                j / cols,
                t
            );


            if (i < rows && j < cols) {

                const a = i * (cols + 1) + j;

                const b = a + cols + 1;

                indices.push(
                    a, b, a + 1,
                    b, b + 1, a + 1
                );

            }

        }

    }


    geo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
            positions,
            3
        )
    );

    geo.setAttribute(
        'uv',
        new THREE.Float32BufferAttribute(
            uvs,
            2
        )
    );

    geo.setIndex(indices);

    geo.computeVertexNormals();

    return geo;

}


/* =========================================
   8. PETAL MATERIAL
========================================= */

function createPetalMaterial(texture) {

    return new THREE.MeshStandardMaterial({

        map: texture,

        color: 0xffffff,

        roughness: 0.65,

        metalness: 0.02,

        side: THREE.DoubleSide

    });

}


/* =========================================
   9. SUNFLOWER PETAL RINGS
========================================= */

const rings = [

    {
        count: 32,
        radius: 0.43,
        length: 1.65,
        width: 0.23,
        offset: 0
    },

    {
        count: 24,
        radius: 0.38,
        length: 1.35,
        width: 0.20,
        offset: 0.12
    }

];

const totalPetals = 56;

const petalMeshes = [];

let messageIndex = 0;

let petalIndex = 0;


rings.forEach((ring, ringIndex) => {

    for (let i = 0; i < ring.count; i++) {

        const angle =
            (i / ring.count) * Math.PI * 2
            + ring.offset;


        const textureIndex =
            petalIndex % languageTextures.length;


        const material = createPetalMaterial(
            languageTextures[textureIndex]
        );


        const petal = new THREE.Mesh(

            createPetalGeometry(
                ring.length,
                ring.width
            ),

            material

        );


        petal.position.set(

            Math.cos(angle) * ring.radius,

            Math.sin(angle) * ring.radius + 0.35,

            ringIndex * 0.045

        );


        petal.rotation.z =
            angle - Math.PI / 2;


        petal.rotation.x =
            Math.sin(angle) * 0.08;


        petal.rotation.y =
            Math.cos(angle) * 0.06;


        flower.add(petal);

        petalMeshes.push(petal);

        petalIndex++;


        // Total message distribution

        messageIndex += Math.floor(
            TOTAL_MESSAGES / totalPetals
        ) + (
            petalIndex <= TOTAL_MESSAGES % totalPetals
                ? 1
                : 0
        );

    }

});


/* =========================================
   10. CENTER TEXTURE
========================================= */

function createCenterTexture() {

    const canvas = document.createElement('canvas');

    canvas.width = 1024;
    canvas.height = 1024;

    const ctx = canvas.getContext('2d');


    const gradient = ctx.createRadialGradient(
        512, 512, 80,
        512, 512, 512
    );

    gradient.addColorStop(0, '#a65a23');

    gradient.addColorStop(0.5, '#633313');

    gradient.addColorStop(1, '#241008');

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, 1024, 1024);


    // Sunflower seeds

    for (let i = 0; i < 2200; i++) {

        const angle = i * 2.39996;

        const radius = Math.sqrt(i / 2200) * 440;

        const x = 512 + Math.cos(angle) * radius;

        const y = 512 + Math.sin(angle) * radius;


        ctx.save();

        ctx.translate(x, y);

        ctx.rotate(angle);

        ctx.fillStyle =
            i % 2 === 0 ? '#e3ae51' : '#42200e';

        ctx.beginPath();

        ctx.ellipse(
            0, 0,
            4, 8,
            0, 0, Math.PI * 2
        );

        ctx.fill();

        ctx.restore();

    }


    ctx.font = 'bold 38px Arial';

    ctx.textAlign = 'center';

    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#fff1b4';

    ctx.fillText(
        'I LOVE YOU',
        512,
        512
    );


    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    texture.anisotropy =
        renderer.capabilities.getMaxAnisotropy();

    return texture;

}


/* =========================================
   11. CENTER CIRCLE
========================================= */

const center = new THREE.Mesh(

    new THREE.CircleGeometry(
        0.78,
        96
    ),

    new THREE.MeshStandardMaterial({

        map: createCenterTexture(),

        roughness: 0.85,

        metalness: 0

    })

);

center.position.set(
    0,
    0.35,
    0.28
);

flower.add(center);


/* =========================================
   12. CENTER BORDER
========================================= */

const border = new THREE.Mesh(

    new THREE.TorusGeometry(
        0.78,
        0.045,
        12,
        96
    ),

    new THREE.MeshStandardMaterial({

        color: 0xd78a30,

        roughness: 0.65

    })

);

border.position.set(
    0,
    0.35,
    0.30
);

flower.add(border);


/* =========================================
   13. STEM
========================================= */

const greenMaterial = new THREE.MeshStandardMaterial({

    color: 0x347747,

    roughness: 0.8

});


const stem = new THREE.Mesh(

    new THREE.CylinderGeometry(
        0.055,
        0.09,
        2.7,
        20
    ),

    greenMaterial

);

stem.position.set(
    0,
    -1.55,
    -0.12
);

flower.add(stem);


/* =========================================
   14. LEAVES
========================================= */

function createLeaf(side, yPosition) {

    const leaf = new THREE.Mesh(

        new THREE.SphereGeometry(
            1,
            32,
            20
        ),

        new THREE.MeshStandardMaterial({

            color: 0x3b8950,

            roughness: 0.8

        })

    );

    leaf.scale.set(
        0.62,
        0.13,
        0.28
    );

    leaf.position.set(
        side * 0.38,
        yPosition,
        0
    );

    leaf.rotation.z =
        side > 0 ? 0.45 : Math.PI - 0.45;

    flower.add(leaf);

}

createLeaf(-1, -1.2);

createLeaf(1, -1.75);


/* =========================================
   15. FLOWER POSITION
========================================= */

flower.position.set(
    0,
    0.05,
    0
);

flower.scale.setScalar(1.12);


/* =========================================
   16. AUTOMATIC LANGUAGE ANIMATION
========================================= */

let currentLanguage = 0;

setInterval(() => {

    currentLanguage++;

    petalMeshes.forEach((petal, index) => {

        const languageIndex =
            (currentLanguage + index) %
            languageTextures.length;

        petal.material.map =
            languageTextures[languageIndex];

        petal.material.needsUpdate = true;

    });

}, 2500);


/* =========================================
   17. DRAG ROTATION
========================================= */

let isDragging = false;

let targetX = 0.05;

let targetY = 0;

let previousX = 0;

let previousY = 0;

const pointers = new Map();

let previousPinch = 0;


/* =========================================
   18. ZOOM SETTINGS
========================================= */

let zoom = 9;

let targetZoom = 9;

const MIN_ZOOM = 5.8;

const MAX_ZOOM = 12;


function updateZoom(value) {

    targetZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, value)
    );

}


/* =========================================
   19. POINTER DOWN
========================================= */

stage.addEventListener('pointerdown', (e) => {

    pointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
    });

    stage.setPointerCapture(e.pointerId);


    if (pointers.size === 1) {

        isDragging = true;

        previousX = e.clientX;

        previousY = e.clientY;

    }


    if (pointers.size === 2) {

        const p = [...pointers.values()];

        previousPinch = Math.hypot(
            p[0].x - p[1].x,
            p[0].y - p[1].y
        );

        isDragging = false;

    }

});


/* =========================================
   20. POINTER MOVE
========================================= */

stage.addEventListener('pointermove', (e) => {

    if (!pointers.has(e.pointerId)) return;

    pointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
    });


    if (pointers.size === 1) {

        const dx = e.clientX - previousX;

        const dy = e.clientY - previousY;

        targetY += dx * 0.008;

        targetX += dy * 0.006;

        targetX = Math.max(
            -1.1,
            Math.min(1.1, targetX)
        );

        previousX = e.clientX;

        previousY = e.clientY;

    }


    // Mobile pinch zoom

    if (pointers.size === 2) {

        const p = [...pointers.values()];

        const distance = Math.hypot(
            p[0].x - p[1].x,
            p[0].y - p[1].y
        );

        updateZoom(
            targetZoom -
            (distance - previousPinch) * 0.012
        );

        previousPinch = distance;

    }

});


/* =========================================
   21. POINTER END
========================================= */

function pointerEnd(e) {

    pointers.delete(e.pointerId);

    isDragging = pointers.size === 1;

    if (isDragging) {

        const p = [...pointers.values()][0];

        previousX = p.x;

        previousY = p.y;

    }

}

stage.addEventListener('pointerup', pointerEnd);

stage.addEventListener('pointercancel', pointerEnd);


/* =========================================
   22. MOUSE WHEEL ZOOM
========================================= */

stage.addEventListener('wheel', (e) => {

    e.preventDefault();

    updateZoom(
        targetZoom + e.deltaY * 0.006
    );

}, { passive: false });


/* =========================================
   23. DOUBLE CLICK RESET
========================================= */

stage.addEventListener('dblclick', () => {

    updateZoom(9);

    targetX = 0.05;

    targetY = 0;

});


/* =========================================
   24. RESPONSIVE RESIZE
========================================= */

function resize() {

    const width = stage.clientWidth;

    const height = stage.clientHeight;

    if (!width || !height) return;

    renderer.setSize(
        width,
        height,
        false
    );

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

}

window.addEventListener('resize', resize);

resize();


/* =========================================
   25. ANIMATION
========================================= */

const clock = new THREE.Clock();


function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();


    // Smooth zoom

    zoom += (targetZoom - zoom) * 0.12;

    camera.position.z = zoom;


    // Automatic rotation

    if (!isDragging && pointers.size === 0) {

        targetY += 0.0005;

    }


    flower.rotation.y +=
        (targetY - flower.rotation.y) * 0.04;


    flower.rotation.x +=
        (targetX - flower.rotation.x) * 0.04;


    // Floating effect

    flower.position.y =
        0.05 + Math.sin(time * 0.8) * 0.035;


    renderer.render(scene, camera);

}

animate();


/* =========================================
   26. REMOVE LOADING
========================================= */

if (loading) {

    loading.remove();

}


/* =========================================
   27. LOVE POPUP
========================================= */

const modal = document.getElementById('modal');

const surprise = document.getElementById('surprise');

const closeBtn = document.getElementById('close');


if (surprise && modal) {

    surprise.addEventListener('click', () => {

        modal.classList.add('show');

        modal.setAttribute(
            'aria-hidden',
            'false'
        );

    });

}


function closeModal() {

    if (!modal) return;

    modal.classList.remove('show');

    modal.setAttribute(
        'aria-hidden',
        'true'
    );

}


if (closeBtn) {

    closeBtn.addEventListener(
        'click',
        closeModal
    );

}


if (modal) {

    modal.addEventListener('click', (e) => {

        if (e.target === modal) {

            closeModal();

        }

    });

}


document.addEventListener('keydown', (e) => {

    if (e.key === 'Escape') {

        closeModal();

    }

});


/* =========================================
   28. SUCCESS MESSAGE
========================================= */

console.log('SUNFLOWER CREATED SUCCESSFULLY 🌻');

console.log('Total love messages:', TOTAL_MESSAGES);

console.log('Languages:', languages.length);

console.log('Total petals:', totalPetals);

console.log('Automatic language animation enabled ❤️');