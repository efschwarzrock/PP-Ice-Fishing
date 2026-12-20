import * as THREE from 'three';
import * as TipUps from '../TipUps/TipUps.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

// Configs     guid r = .1
let handleOffset = 0.25, centerOffset = 0, drillGuideRadius = .1, numRotations = 5;
let comMass = 1.4, comAngularInertia = .014, keneticMew = .9, angleMew = 25;
let keyboardPower = 1.7;
let timestep = .01;
let iconOffset = .08;
let clickGradient = {min: '#24c71e', max: '#8e0000'}, noClickGradient = {min: '#a3fea0', max: '#fbabab'}, maxDistance = .5;

// data
let drillVelocity = {x: 0, z: 0, angle: 0}, isDrillJammed;
let drillCenter, drillHandle, drillGuide, centerForceIcon, bar, handleForceIcon;
let drillOriginalTilt = 0; 
let centerMoveForward, centerMoveSide, centerForceAngle, mouse3D;
let cos, sin;

export function initializeDrilling(){
    // initialize data variables
    drillOriginalTilt = cameraThree.rotation.x;
    isDrillJammed = false;
    drillRotationsRadians = 0;

    stopMouseControls();
    populateScene();
}

function populateScene(){
    // Add geometries to scene
    var centerGeometry = new THREE.SphereGeometry( .05, 16, 8 );
    var centerMaterial = new THREE.MeshBasicMaterial( { color: 0x999900 } );
    drillCenter = new THREE.Mesh( centerGeometry, centerMaterial );
    drillCenter.position.x = cameraThree.position.x;
    drillCenter.position.z = cameraThree.position.z;
    drillCenter.position.y = cameraThree.position.y-.5;
    scene.add( drillCenter );
    drillCenterWindowCords = getPointWindowPosition(drillCenter.position.x, drillCenter.position.y, drillCenter.position.z);

    cos = Math.cos(cameraThree.rotation.y);
    sin = Math.sin(cameraThree.rotation.y);
    let handleStart = {x: handleOffset+centerOffset, z: 0};
    var handleGeometry = new THREE.SphereGeometry( .05, 16, 8 );
    var handleMaterial = new THREE.MeshBasicMaterial( { color: 0x992200 } );
    drillHandle = new THREE.Mesh( handleGeometry, handleMaterial );
    drillHandle.position.x = cameraThree.position.x + handleStart.x*cos - handleStart.z*sin;
    drillHandle.position.z = cameraThree.position.z + -handleStart.z*cos - handleStart.x*sin;
    drillHandle.position.y = cameraThree.position.y-.49;
    scene.add( drillHandle );

    var guideGeometry = new THREE.CircleGeometry( drillGuideRadius, 16);
    var guideMaterial = new THREE.MeshBasicMaterial( { color: 0xFFCCCC } );
    drillGuide = new THREE.Mesh( guideGeometry, guideMaterial );
    drillGuide.position.x = cameraThree.position.x;
    drillGuide.position.z = cameraThree.position.z;
    drillGuide.position.y = cameraThree.position.y-.5;
    drillGuide.rotation.x = -3.1415/2
    scene.add( drillGuide );

    var forceIconGeometry = new THREE.ConeGeometry( .02, .04, 4 );
    var forceIconMaterial = new THREE.MeshBasicMaterial( { color: 0x999900 } );
    centerForceIcon = new THREE.Mesh( forceIconGeometry, forceIconMaterial );
    centerForceIcon.position.x = cameraThree.position.x;
    centerForceIcon.position.z = cameraThree.position.z;
    centerForceIcon.position.y = drillCenter.position.y;
    centerForceIcon.rotation.x = -3.1415/2;
    scene.add( centerForceIcon );

    var barPoints = [
        new THREE.Vector3(0,0,0),
        new THREE.Vector3(0,0,0)
    ];
    var barGeometry = new LineGeometry();
    barGeometry.setFromPoints( barPoints );
    var barMaterial = new LineMaterial( { linewidth: .02, color: '#5b5b5b', worldUnits: true } );
    bar = new Line2( barGeometry, barMaterial );
    scene.add( bar );

    var handleForceIconPoints = [
        new THREE.Vector3(0,0,0),
        new THREE.Vector3(0,0,0)
    ];
    var handleForceIconGeometry = new LineGeometry();
    handleForceIconGeometry.setFromPoints( handleForceIconPoints );
    var handleForceIconMaterial = new LineMaterial( { linewidth: .01, color: '#ff0000', worldUnits: true } );
    handleForceIcon = new Line2( handleForceIconGeometry, handleForceIconMaterial );
    scene.add( handleForceIcon );
}

export function finalizeDrilling(){
    // Set data
    cameraThree.rotation.x = drillOriginalTilt;
    drillVelocity = {x: 0, z: 0, angle: 0};

    // Delete objects from scene
    scene.remove( drillCenter );
    scene.remove( drillHandle );
    scene.remove( drillGuide );
    scene.remove( centerForceIcon );
    scene.remove( bar );
    scene.remove( handleForceIcon );
    drillCenter = null;
    drillHandle = null;
    centerForceIcon = null;
    drillGuide = null;
    bar = null;
    handleForceIcon = null;

    if(drillRotationsRadians > 3.1415*2*numRotations){
        createHole();
        holesBeingSetup = [{x: cameraThree.position.x, z: cameraThree.position.z, isScooped: false, tipUp: null, isBaited: false, wasPreviouslySetUp: false}];
    }
}

function createHole(){
    var iceHoleGeometry = new THREE.CylinderGeometry( .2, .2, .1, 16 );
    var iceHoleMaterial= new THREE.MeshBasicMaterial( { color: 0x38298B } );
    var iceHole = new THREE.Mesh( iceHoleGeometry, iceHoleMaterial );
    iceHole.position.x = cameraThree.position.x;
    iceHole.position.z = cameraThree.position.z;
    iceHole.position.y = cameraThree.position.y-1.04;
    scene.add( iceHole );
}

export function handleDrillKeyDown(key){
    if(key == 'KeyO'){
        gameState = "main";
    }
}

export function moveDrill(){
    // lock camera
    cameraThree.rotation.x = -3.1415/2;

    let centerOfMass = {
        x: (drillHandle.position.x - drillCenter.position.x)*centerOffset/(centerOffset + handleOffset) + drillCenter.position.x,
        z: (drillHandle.position.z - drillCenter.position.z)*centerOffset/(centerOffset + handleOffset) + drillCenter.position.z,
        angle: Math.atan2(drillHandle.position.z - drillCenter.position.z, drillHandle.position.x - drillCenter.position.x),
        mass: comMass, angularInertia: comAngularInertia
    };

    // Calculate Acceleration
    let accelerationCenter = getCenterAcceleration(centerOfMass);
    let accelerationMouse = getHandleAcceleration(centerOfMass);
    let accelerationFriction = getFrinctionAcceleration();

    let acceleration = {
        x: accelerationCenter.x + accelerationFriction.x + accelerationMouse.x,
        z: accelerationCenter.z + accelerationFriction.z + accelerationMouse.z,
        angle: accelerationCenter.angle + accelerationFriction.angle + accelerationMouse.angle
    }

    // Calculate velocity
    stepVelocity(acceleration);

    // Jam logic
    checkJam();

    // Calculate Move
    centerOfMass.x += drillVelocity.x*timestep;
    centerOfMass.z += drillVelocity.z*timestep;
    centerOfMass.angle += drillVelocity.angle*timestep;
    drillRotationsRadians -= drillVelocity.angle*timestep; // - because We want it to turn counter clockwise

    // Update Positions
    renderDrill(centerOfMass, mouse3D.x, mouse3D.z);

    if(drillRotationsRadians > 3.1415*2*numRotations){
        gameState = "scooping";
    }
}

function getCenterAcceleration(centerOfMass){
    setCenterInput();
    
    let centerForce = {
        x: (centerMoveSide*cos - centerMoveForward*sin), 
        z: (-centerMoveSide*sin - centerMoveForward*cos)
    };

    // Calculate Acceleration
    let accelerationCenter = {
        x: centerForce.x/centerOfMass.mass, 
        z: centerForce.z/centerOfMass.mass,
        // torque/angularInertia, torque = F*D, 
        // D = centeroffset
        // F = cos(angle+centerForceAngle)*TotalForce
        angle: Math.cos(centerOfMass.angle+centerForceAngle)*Math.sqrt((centerMoveForward*centerMoveForward) + (centerMoveSide*centerMoveSide))*centerOffset/centerOfMass.angularInertia
    }

    return accelerationCenter;
}

function setCenterInput(){
    centerMoveForward = 0, centerMoveSide = 0;
    if(keysPressed.includes('KeyW')){
        centerMoveForward += 1;
    }
    if(keysPressed.includes('KeyS')){
        centerMoveForward -= 1;
    }
    if(keysPressed.includes('KeyA')){
        centerMoveSide -= 1;
    }
    if(keysPressed.includes('KeyD')){
        centerMoveSide += 1;
    }
    centerMoveForward *= keyboardPower;
    centerMoveSide *= keyboardPower;

    if(centerMoveForward != 0 && centerMoveSide != 0){
        centerMoveForward /= Math.sqrt(2);
        centerMoveSide /= Math.sqrt(2);
    }

    centerForceAngle = cameraThree.rotation.y + Math.atan2(-centerMoveSide, centerMoveForward);
}

function getHandleAcceleration(centerOfMass){
    let accelerationMouse = {x: 0, z: 0, angle: 0}

    // we need to calculate this for rendering anyway
    // use raycasting to get mouse position
    let mouse2D = new THREE.Vector2();
    mouse2D.x = (mouseX / window.innerWidth) * 2 - 1;
    mouse2D.y = -(mouseY / window.innerHeight) * 2 + 1;
    let raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse2D, cameraThree);
    // y = cam.y-0.5 plane
    let plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), (cameraThree.position.y-.5)*-1);
    let planeIntersection = new THREE.Vector3();
    // find the intersection and store in planeIntersection
    raycaster.ray.intersectPlane(plane, planeIntersection);

    mouse3D = {x: planeIntersection.x, z: planeIntersection.z};

    if(isMouseDown){      
        let mouseForceScale = 10;
        let mouseForce = {
            x: (mouse3D.x - drillHandle.position.x)*mouseForceScale, 
            z: (mouse3D.z - drillHandle.position.z)*mouseForceScale
        };
        // Max out force
        let mouseForceMagnitude = sqrt(mouseForce.x**2 + mouseForce.z**2);
        if(mouseForceMagnitude > maxDistance*mouseForceScale){
            mouseForce.x = mouseForce.x*(maxDistance*mouseForceScale)/mouseForceMagnitude;
            mouseForce.z = mouseForce.z*(maxDistance*mouseForceScale)/mouseForceMagnitude;
        }
        
        accelerationMouse.x = mouseForce.x/centerOfMass.mass;
        accelerationMouse.z = mouseForce.z/centerOfMass.mass;
        // torque/angularInertia, torque = F*D, 
        // D = handleoffset
        // F = cos(CenterOfMass.angle+mouseForceAngle)*TotalForce
        // TotalForce = sqrt x^2 + z^2
        accelerationMouse.angle = Math.cos(centerOfMass.angle + Math.atan2(mouseForce.x, mouseForce.z))*Math.sqrt((mouseForce.x*mouseForce.x) + (mouseForce.z*mouseForce.z))*handleOffset/centerOfMass.angularInertia;
    }

    return accelerationMouse;
}

function getFrinctionAcceleration(){
    let accelerationFriction = {x: 0, z: 0, angle: 0}
    let linearVeleocityAngle = -3.1415/2;
    if(drillVelocity.x == 0){
        if(drillVelocity.z > 0){
            linearVeleocityAngle = 3.1415/2;
        }
    }else{
        linearVeleocityAngle = Math.atan(drillVelocity.z/drillVelocity.x);
    }

    if(drillVelocity.angle < 0){
        accelerationFriction.angle = angleMew;
    }else if(drillVelocity.angle > 0){
        accelerationFriction.angle = -angleMew;
    }
    if(drillVelocity.x < 0){
        accelerationFriction.x = keneticMew*Math.cos(linearVeleocityAngle)
    }else if(drillVelocity.x > 0){
        accelerationFriction.x = -keneticMew*Math.cos(linearVeleocityAngle)
    }
    if(drillVelocity.z < 0){
        accelerationFriction.z = keneticMew*Math.abs(Math.sin(linearVeleocityAngle))
    }else if(drillVelocity.z > 0){
        accelerationFriction.z = -keneticMew*Math.abs(Math.sin(linearVeleocityAngle))
    }

    return accelerationFriction;
}

function stepVelocity(acceleration){
    let oldDrillVelocity = {x: drillVelocity.x, z: drillVelocity.z, angle: drillVelocity.angle};
    
    drillVelocity.x += acceleration.x*timestep;
    drillVelocity.z += acceleration.z*timestep;
    drillVelocity.angle += acceleration.angle*timestep;
    if((drillVelocity.x > 0 && oldDrillVelocity.x < 0) || (drillVelocity.x < 0 && oldDrillVelocity.x > 0)){
        // Make sure we stop at 0 to prevent friction flipping back and forth.
        drillVelocity.x = 0;
    }
    if((drillVelocity.z > 0 && oldDrillVelocity.z < 0) || (drillVelocity.z < 0 && oldDrillVelocity.z > 0)){
        // Make sure we stop at 0 to prevent friction flipping back and forth.
        drillVelocity.z = 0;
    }
    if((drillVelocity.angle > 0 && oldDrillVelocity.angle < 0) || (drillVelocity.angle < 0 && oldDrillVelocity.angle > 0)){
        // Make sure we stop at 0 to prevent friction flipping back and forth.
        drillVelocity.angle = 0;
    }
}

function checkJam(){
    let distanceFromGuide = Math.sqrt((drillCenter.position.x-drillGuide.position.x)**2 + (drillCenter.position.z-drillGuide.position.z)**2);

    if(distanceFromGuide > drillGuideRadius && !isDrillJammed){
        isDrillJammed = true;
        drillGuide.geometry = new THREE.CircleGeometry( drillGuideRadius/2, 16);
    }

    if(distanceFromGuide < drillGuideRadius/2 && isDrillJammed){
        isDrillJammed = false;
        drillGuide.geometry = new THREE.CircleGeometry( drillGuideRadius, 16);
    }

    if(isDrillJammed){
        drillVelocity.angle = 0;
    }
}

function renderDrill(centerOfMass, mouseX, mouseZ){
    drillHandle.position.x = centerOfMass.x + Math.cos(centerOfMass.angle)*handleOffset;
    drillHandle.position.z = centerOfMass.z + Math.sin(centerOfMass.angle)*handleOffset;
    drillCenter.position.x = centerOfMass.x - Math.cos(centerOfMass.angle)*centerOffset;
    drillCenter.position.z = centerOfMass.z - Math.sin(centerOfMass.angle)*centerOffset;
    drillCenterWindowCords = getPointWindowPosition(drillCenter.position.x, drillCenter.position.y, drillCenter.position.z);


    centerForceIcon.position.x = drillCenter.position.x + iconOffset*(centerMoveSide*cos/keyboardPower - centerMoveForward*sin/keyboardPower);
    centerForceIcon.position.z = drillCenter.position.z + iconOffset*(-centerMoveSide*sin/keyboardPower - centerMoveForward*cos/keyboardPower);
    
    centerForceIcon.rotation.z = centerForceAngle;

    var newBarPoints = [
        new THREE.Vector3(drillHandle.position.x,drillHandle.position.y+.03,drillHandle.position.z),
        new THREE.Vector3(drillCenter.position.x,drillCenter.position.y+.01,drillCenter.position.z)
    ];
    bar.geometry.setFromPoints(newBarPoints);

    var newHanleForceIconPoints = [
        new THREE.Vector3(drillHandle.position.x,drillHandle.position.y,drillHandle.position.z),
        new THREE.Vector3(mouseX, cameraThree.position.y - .5,mouseZ)
    ];
    handleForceIcon.geometry.setFromPoints(newHanleForceIconPoints);

    let hanleForceIconLength = Math.sqrt(
        ((newHanleForceIconPoints[0].x-newHanleForceIconPoints[1].x)**2) + 
        ((newHanleForceIconPoints[0].z-newHanleForceIconPoints[1].z)**2) 
    )
    let newColor;
    if(isMouseDown){
        newColor = scaleColors(clickGradient.max, clickGradient.min, Math.min(1, hanleForceIconLength/maxDistance));
    }else{
        newColor = scaleColors(noClickGradient.max, noClickGradient.min, Math.min(1, hanleForceIconLength/maxDistance));
    }
    handleForceIcon.material.color.set(newColor);
}

function getPointWindowPosition(x, y, z){
    let pointVector = new THREE.Vector3(x, y, z);

    pointVector.project(cameraThree);

    let window = renderer.domElement.getBoundingClientRect();
    let wX = ((pointVector.x + 1) / 2) * window.width + window.left;
    let wY = ((-pointVector.y + 1) / 2) * window.height + window.top;
    return {x: wX, y: wY};
}