import * as THREE from 'three';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

// configs
let verStickSize = 1, supportStickLength = .6, stickThickness = .05, stickOffset = .01;
let flagSpeed = .12, flagSize = .2;
let tipUpInteractionDistance = .7, tipUpInteractionColor = '#ffff00', tipUpInteractionSize = .1;
let setUpTipUpInteractionColor = '#ffff00', setUpTipUpInteractionSize = .06;

export function initTipUp(x = null, z = null, y=-.97, centerStickRotation=0, endStickRotation=0, yRotation=0){
    let tipUp = {
        x: x, 
        z: z,
        y: y,
        centerStickRotation: centerStickRotation,
        endStickRotation: endStickRotation,
        flagAngle: 3.14,
        flagBase: verStickSize/2,
        yRotation: yRotation,
        wireLength: .45, // TODO move to config
        // in radians of reel travel
        lineLength: 5*(2*Math.PI),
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

// TODO standardize endStickRotation and flagAngle
export function initSetUpTipUp(x, z, y, centerStickRotation, endStickRotation, yRotation, flagRotation, flagBase, showGrabIconCenterStick, showGrabIconEndStick, showGrabIconFlag){
    let tipUp = {
        x: x, 
        z: z,
        y: y,
        centerStickRotation: centerStickRotation,
        endStickRotation: endStickRotation,
        yRotation: yRotation,
        flagAngle: flagRotation,
        flagBase: flagBase,
        wireLength: .45, // TODO move to config
        // in radians of reel travel
        lineLength: 5*(2*Math.PI),
        geometry: null
    };
    let geometry = createTipUpGeometry(tipUp, showGrabIconCenterStick, showGrabIconEndStick, showGrabIconFlag);
    tipUp.geometry = geometry;
    moveFlag(tipUp, tipUp.flagAngle)
    return tipUp;
}

// Just populates the scene and returns the geometry collection, does not modify tipUp.
function createTipUpGeometry(tipUp, showGrabIconCenterStick = false, showGrabIconEndStick = false, showGrabIconFlag = false){
    // sticks
    var stickMaterial = new THREE.MeshBasicMaterial( { color: "#825b12" } );
    var stickMaterialA = new THREE.MeshBasicMaterial( { color: "#61440e" } );
    var stickMaterialB = new THREE.MeshBasicMaterial( { color: "#725010" } );
    var icon = null;

    var zStickGeometry = new THREE.BoxGeometry( stickThickness, stickThickness, supportStickLength);
    var zStick = new THREE.Mesh( zStickGeometry, stickMaterialB );
    var endStick = new THREE.Group();
    endStick.add(zStick);
    if(showGrabIconEndStick){       
        let iconGeometry = new THREE.SphereGeometry(setUpTipUpInteractionSize, 16, 16);
        let interactionMaterial = new THREE.MeshBasicMaterial({ color: setUpTipUpInteractionColor,  });
        icon = new THREE.Mesh( iconGeometry, interactionMaterial );
        icon.position.z = supportStickLength/2;
        endStick.add(icon);
    }
    endStick.position.x = stickThickness+stickOffset;
    endStick.position.z = stickThickness+stickOffset;
    endStick.position.y = stickThickness+stickOffset;
    endStick.rotation.y = tipUp.endStickRotation;

    var xStickGeometry = new THREE.BoxGeometry( supportStickLength, stickThickness, stickThickness);
    var xStick = new THREE.Mesh( xStickGeometry, stickMaterialA );
    var centerStick = new THREE.Group();
    centerStick.add(xStick);
    if(showGrabIconCenterStick){ 
        let iconGeometry = new THREE.SphereGeometry(setUpTipUpInteractionSize, 16, 16);
        let interactionMaterial = new THREE.MeshBasicMaterial({ color: setUpTipUpInteractionColor,  });
        icon = new THREE.Mesh( iconGeometry, interactionMaterial );
        icon.position.x = supportStickLength/2;
        centerStick.add(icon);
    }
    centerStick.position.z = stickThickness+stickOffset;

    var supportSticks = new THREE.Group();
    supportSticks.add(centerStick);
    supportSticks.add(endStick);
    supportSticks.rotation.z = tipUp.centerStickRotation;
  
    var vertStickGeometry = new THREE.BoxGeometry( stickThickness, verStickSize, stickThickness);
    var vertStick = new THREE.Mesh( vertStickGeometry, stickMaterial );

    // Flag. Possitions get set in moveFlag.
    var flagMaterial = new THREE.MeshBasicMaterial( { color: 0xff6a00, side: THREE.DoubleSide } );
    var flagGeometry = new THREE.PlaneGeometry(flagSize,flagSize);
    var flag = new THREE.Mesh( flagGeometry, flagMaterial );
    flag.position.x = flagSize/2;
    flag.position.y = tipUp.wireLength-flagSize/2;
    var wireFlag = new THREE.Group();
    if(showGrabIconFlag){ 
        let iconGeometry = new THREE.SphereGeometry(setUpTipUpInteractionSize, 16, 16);
        let interactionMaterial = new THREE.MeshBasicMaterial({ color: setUpTipUpInteractionColor,  });
        icon = new THREE.Mesh( iconGeometry, interactionMaterial );
        icon.position.y = tipUp.wireLength;
        wireFlag.add(icon);
    }

    var wirePoints = [
        new THREE.Vector3(0,0,0),
        new THREE.Vector3(0,tipUp.wireLength,0)
    ];
    var wireGeometry = new LineGeometry();
    wireGeometry.setFromPoints( wirePoints );
    var wireMaterial = new LineMaterial( { linewidth: stickThickness*0.4, color: 0x6b6b6b, worldUnits: true } );
    var wire = new Line2( wireGeometry, wireMaterial );

    wireFlag.add(wire);
    wireFlag.add(flag);
    wireFlag.position.y = tipUp.flagBase;
    wireFlag.rotation.z = tipUp.flagAngle;

    var totalTipUp = new THREE.Group();
    totalTipUp.add(vertStick);
    totalTipUp.add(supportSticks);
    totalTipUp.add(wireFlag);
    totalTipUp.position.x = tipUp.x;
    totalTipUp.position.y = tipUp.y;
    totalTipUp.position.z = tipUp.z;
    totalTipUp.rotation.y = tipUp.yRotation;
    scene.add(totalTipUp);

    let geometry = {
        total: totalTipUp,
        flag: wireFlag,
        wire: wire,
        icon: icon,
        supportSticks: supportSticks,
        endStick: endStick
    };

    return geometry;
}

export function moveFlag(tipUp, flagAngle){
    tipUp.geometry.flag.rotation.z = flagAngle;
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

export function checkHolesBeingSetUp(){
    if(holesBeingSetup.length == 0){
        return;
    }
    let holeBeingSetup = holesBeingSetup[0];
    if(holeBeingSetup.x != null && holeBeingSetup.z != null 
        && holeBeingSetup.tipUp != null && holeBeingSetup.isBaited 
        && holeBeingSetup.isScooped){
        // check if this is an old tip up, if so we need to do a bunch of clean up.
        if(holeBeingSetup.wasPreviouslySetUp){
            reinitTipUp(holeBeingSetup.tipUp);
            moveFlag(holeBeingSetup.tipUp, holeBeingSetup.tipUp.flagAngle);
            holesBeingSetup.shift();
            return;
        }
        initTipUp(holeBeingSetup.x, holeBeingSetup.z, -.97,
            holeBeingSetup.tipUp.centerStickRotation, 
            holeBeingSetup.tipUp.endStickRotation,
            holeBeingSetup.tipUp.geometry.total.rotation.y
        );
        holesBeingSetup.shift();
    }
}