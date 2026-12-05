import * as THREE from 'three';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

// configs
let flagSpeed = .12, flagSize = .2;
let tipUpInteractionDistance = .7, tipUpInteractionColor = '#ffff00', tipUpInteractionSize = .1;

export function initTipUp(x = null, z = null){
    let tipUp = {
        x: x, 
        z: z,
        wireLength: .25,
        lineLength: 30,
        flagAngle: 3.14,
        isTripped: false,
        geometry: null,
        biteIntervalId: null,
        interactionCircle: null,
        fishOn: null
    };
    if(x == null){
        tipUp.x = cameraThree.position.x;
        tipUp.z = cameraThree.position.z;
    }
    
    let geometry = createTipUpGeometry(tipUp);
    tipUp.geometry = geometry;
    moveFlag(tipUp, tipUp.flagAngle)
    tipUps.push(tipUp);
    initTipUpBites(tipUp);
}

// Just populates the scene and returns the geometry collection, does not modify tipUp.
function createTipUpGeometry(tipUp){
    // sticks
    var stickMaterial = new THREE.MeshBasicMaterial( { color: 0x825b12 } );

    var vertStickGeometry = new THREE.BoxGeometry( .05, 1, .05);
    var vertStick = new THREE.Mesh( vertStickGeometry, stickMaterial );
    positionStick(vertStick, tipUp);
    scene.add( vertStick );

    var xStickGeometry = new THREE.BoxGeometry( .6, .05, .05);
    var xStick = new THREE.Mesh( xStickGeometry, stickMaterial );
    positionStick(xStick, tipUp);
    scene.add( xStick );

    var zStickGeometry = new THREE.BoxGeometry( .05, .05, .6);
    var zStick = new THREE.Mesh( zStickGeometry, stickMaterial );
    positionStick(zStick, tipUp);
    scene.add( zStick );

    // Flag. Possitions get set in moveFlag.
    var flagMaterial = new THREE.MeshBasicMaterial( { color: 0xff6a00, side: THREE.DoubleSide } );
    var flagGeometry = new THREE.PlaneGeometry(flagSize,flagSize);
    var flag = new THREE.Mesh( flagGeometry, flagMaterial );
    scene.add( flag );

    var wirePoints = [
        new THREE.Vector3(0,0,0),
        new THREE.Vector3(0,0,0)
    ];
    var wireGeometry = new LineGeometry();
    wireGeometry.setFromPoints( wirePoints );
    var wireMaterial = new LineMaterial( { linewidth: .02, color: 0x6b6b6b, worldUnits: true } );
    var wire = new Line2( wireGeometry, wireMaterial );
    scene.add( wire );

    let geometry = {
        vertStick: vertStick,
        xStick: xStick,
        zStick: zStick,
        flag: flag,
        wire: wire
    };

    return geometry;
}

function positionStick(stick, tipUp){
    stick.position.x = tipUp.x;
    stick.position.z = tipUp.z;
    stick.position.y = cameraThree.position.y-.97;
}

export function moveFlag(tipUp, flagAngle){
    let topTipUp = {
        x: tipUp.x,
        y: tipUp.geometry.vertStick.position.y + tipUp.geometry.vertStick.geometry.parameters.height/2,
        z: tipUp.z
    };

    // I am assuming the flag is a square. TODO update this
    let legthFromCenterToCorner = Math.sqrt(2)*tipUp.geometry.flag.geometry.parameters.height/2
    let xAdj = legthFromCenterToCorner*Math.sin(flagAngle - 0.785398);
    let yAdj = legthFromCenterToCorner*Math.cos(flagAngle - 0.785398);

    tipUp.geometry.flag.position.x = topTipUp.x + tipUp.wireLength*Math.sin(flagAngle) + xAdj;
    tipUp.geometry.flag.position.y = topTipUp.y + tipUp.wireLength*Math.cos(flagAngle) + yAdj;
    tipUp.geometry.flag.position.z = topTipUp.z;
    tipUp.geometry.flag.rotation.z = -flagAngle;

    var wirePoints = [
        // Attach to the top of the tipup
        new THREE.Vector3( topTipUp.x, topTipUp.y, topTipUp.z ),
        // Attach to the flag
        new THREE.Vector3( topTipUp.x + (tipUp.wireLength+tipUp.geometry.flag.geometry.parameters.height)*Math.sin(flagAngle), topTipUp.y + (tipUp.wireLength+tipUp.geometry.flag.geometry.parameters.height)*Math.cos(flagAngle), tipUp.geometry.flag.position.z )
    ];
    tipUp.geometry.wire.geometry.setFromPoints(wirePoints);
}

export function renderTipUps(){
    tipUps.forEach((tipUp, i, tipUps) => {
        if(tipUp.isTripped){
            if(tipUp.flagAngle > 0){
                tipUp.flagAngle -= flagSpeed;
                moveFlag(tipUp, tipUp.flagAngle);
            }
            let cameraDistFromTipUp = Math.sqrt(
                (tipUp.x - cameraThree.position.x)**2 + 
                (tipUp.z - cameraThree.position.z)**2);

            if(cameraDistFromTipUp < tipUpInteractionDistance){
                handleTipUpInteraction(tipUp, cameraDistFromTipUp);
            }
            if(cameraDistFromTipUp > tipUpInteractionDistance && tipUp.interactionCircle != null){
                scene.remove(tipUp.interactionCircle);
                tipUp.interactionCircle = null;
            }

            // Simulate fish.
            tipUp.lineLength += tipUp.fishOn.swimFree();
        }
    });
}

function handleTipUpInteraction(tipUp, cameraHorizontalDistFromTipUp){
    if(tipUp.interactionCircle == null){
        let interactionGeometry = new THREE.CircleGeometry(tipUpInteractionSize, 16);
        let interactionMaterial = new THREE.MeshBasicMaterial({ color: tipUpInteractionColor,  });
        let interactionCircle = new THREE.Mesh( interactionGeometry, interactionMaterial );
        interactionCircle.position.x = tipUp.x;
        interactionCircle.position.y = -.9;
        interactionCircle.position.z = tipUp.z;
        interactionCircle.rotation.order = "YXZ";
        tipUp.interactionCircle = interactionCircle;
        scene.add(interactionCircle);
    }        
    
    // math is hard
    tipUp.interactionCircle.rotation.y = -Math.atan2(
        tipUp.x-cameraThree.position.x,-(tipUp.z-cameraThree.position.z));

    tipUp.interactionCircle.rotation.x = -Math.atan2(
        cameraThree.position.y - tipUp.interactionCircle.position.y,
    cameraHorizontalDistFromTipUp);
}

function handleTipUpClick(tipUp){
    // Ray-trace camera
    // use raycasting to get cross hair possition
    let crosshair2D = new THREE.Vector2();
    crosshair2D.x = 0;
    crosshair2D.y = 0;
    let raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(crosshair2D, cameraThree);

    // get the plane of the circle
    let normal = new THREE.Vector3();
    tipUp.interactionCircle.getWorldDirection(normal);
    let plane = new THREE.Plane();
    plane.setFromNormalAndCoplanarPoint(normal, tipUp.interactionCircle.position);
    let planeIntersection = new THREE.Vector3();
    // find the intersection and store in planeIntersection
    raycaster.ray.intersectPlane(plane, planeIntersection);

    // check if trace is inside interaction circle
    let distanceFromCenter = planeIntersection.distanceTo(tipUp.interactionCircle.position);
    if(distanceFromCenter <= tipUpInteractionSize){
        gameState = "reelIn";
        tipUpReelingIn = tipUp;
    }
}

export function reinitTipUps(){
    tipUps.forEach((tipUp, i, tipUps) => {
        reinitTipUp(tipUp);
        // move the flag back
        moveFlag(tipUp, tipUp.flagAngle);
    });
}

export function handleAllTipUpClicks(){
    tipUps.forEach((tipUp, i, tipUps) => {
        // Make sure we have not already found a tipUp to reel in.
        if(tipUp.interactionCircle != null && gameState != "reelingIn"){
            handleTipUpClick(tipUp);
        }
    });
}