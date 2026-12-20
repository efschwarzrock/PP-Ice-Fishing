import * as THREE from 'three';
import * as TipUps from './TipUps/TipUps.js'
import * as GameStateLogic from './GameState/GameStateLogicThree.js'

function init(){
    // Create an empty scene
    scene = new THREE.Scene();

    // Create a basic perspective camera
    cameraThree = new THREE.PerspectiveCamera( 75, window.innerWidth/window.innerHeight, 0.1, 1000 );
    cameraThree.position.z = 10;
    cameraThree.position.y = 0;
    cameraThree.rotation.order = "YXZ";

    // Create a renderer with Antialiasing
    renderer = new THREE.WebGLRenderer( { antialias: true } );
    renderer.setPixelRatio( window.devicePixelRatio );
    renderer.setSize( window.innerWidth, window.innerHeight );
    renderer.setAnimationLoop( animate );

    console.log(window.innerWidth + ", " + window.innerHeight);

    //TipUps.initTipUp(0,-20)
    //TipUps.initTipUp(1,9)
    //TipUps.initTipUp(1,8)
    //TipUps.initTipUp(1,9)
    
    render();
}

function animate() {
    render();
}


function render() {
    testFrameRate();

    if(gameState != oldGameState){
        GameStateLogic.handleChangeGameState();
        handleChangeGameStateFive();
        oldGameState = gameState;
    }
    GameStateLogic.renderGameStateThree();

    TipUps.renderTipUps();

    //getPoint();

    // Render the scene
    renderer.render(scene, cameraThree);

    if(keysPressed.includes('KeyV') && !tipUps[0].isTripped){
        //console.log(tipUps)
        //tipUps[0].isTripped = true;
        //tipUps[1].isTripped = true;
        //tipUps[2].isTripped = true;
        //tipUps[3].isTripped = true;
        //tipUps[0].fishOn = new Perch();
        //tipUps[1].fishOn = new Bass();
        //tipUps[2].fishOn = new Bass();
        //tipUps[3].fishOn = new Trout();
    }

    if(keysPressed.includes('KeyR')){
        //gameState = "scooping";
    }
}

// TODO test Method
function getPoint(){
    if(keysPressed.includes('KeyZ')){
        cameraThree.position.y = 150;
    
        // use raycasting to get mouse position
        let mouse2D = new THREE.Vector2();
        mouse2D.x = (mouseX / window.innerWidth) * 2 - 1;
        mouse2D.y = -(mouseY / window.innerHeight) * 2 + 1;
        let raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse2D, cameraThree);
        // y = 0 plane
        let plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), (0)*-1);
        let planeIntersection = new THREE.Vector3();
        // find the intersection and store in planeIntersection
        raycaster.ray.intersectPlane(plane, planeIntersection);
        let mouse3D = {x: planeIntersection.x, z: planeIntersection.z};
        //console.log(mouse3D);
    }
}

// TODO Test Method
let frames = 0;
let oldTime = 0;
function testFrameRate(){
    frames++;
    let time = Date.now();
    if(time > oldTime + 100){
        let frameRate = 1000*frames/(time-oldTime);
        if(frameRate > 64 || frameRate < 56){
            //console.log(frameRate)
        }
        oldTime = time;
        frames = 0;
    }
}

init();