import * as THREE from 'three';
import * as TipUps from '../TipUps/TipUps.js'

// configs
let distFromCamera = 1;
let rotationSensitivityX = 12, rotationSensitivityY = 6;
let setUpTipUpInteractionHitBox = .07;

// data
let currentSetUpTipUp;
let mousePrevPosition = null, mouseCurrentPosition = null, dropFlag=false; 
let movementStage = "begin", grabbingIconWorlPosOriginal = null, originalAngle = 0; 

export function initializeSetUpTipUp(){
    grabbingIconWorlPosOriginal = null;
    originalAngle = 0;
    mousePrevPosition = null;
    mouseCurrentPosition = null;
    dropFlag=false;
    currentSetUpTipUp = null;

    // initialize tipup
    currentSetUpTipUp = TipUps.initSetUpTipUp(
        cameraThree.position.x - distFromCamera*Math.sin(cameraThree.rotation.y), 
        cameraThree.position.z - distFromCamera*Math.cos(cameraThree.rotation.y), 
        cameraThree.position.y, 
        Math.PI/2, 
        Math.PI/2,
        cameraThree.rotation.y,
        0, 
        0,
        true, false, false)

    cameraThree.rotation.x = 0;

    movementStage = "begin";
    
    stopMouseControls();
}

export function finalizeSetUpTipUp(){
    scene.remove(currentSetUpTipUp.geometry.total);
    if(movementStage == "done"){
        holesBeingSetup[0].tipUp = currentSetUpTipUp;
    }
}

export function moveSetUpTipUp(){
    setUpTipUpCheckUserInput();

    if(isMouseDown){
        if(grabbingIconWorlPosOriginal != null){
            handleIconGrab();
        }else if(mousePrevPosition != null && movementStage != "begin"){
            let globalSideAxis = new THREE.Vector3().setFromMatrixColumn(cameraThree.matrixWorld, 0).normalize();
            let globalTopAxis = new THREE.Vector3().setFromMatrixColumn(cameraThree.matrixWorld, 1).normalize();

            currentSetUpTipUp.geometry.total.rotateOnWorldAxis(globalTopAxis, rotationSensitivityX*(mouseCurrentPosition.x-mousePrevPosition.x));
            currentSetUpTipUp.geometry.total.rotateOnWorldAxis(globalSideAxis, rotationSensitivityY*(mouseCurrentPosition.y-mousePrevPosition.y));
        }
    }
}

function setUpTipUpCheckUserInput(){
    if(keysPressed.includes('KeyO')){
        gameState = "main";
    }

    if(isMouseDown){
        if(dropFlag && movementStage == "flagTurn"){
            refreshTipUp(movementStage=="center",movementStage=="end",movementStage=="flagUp" || movementStage=="flagTurn");
            movementStage = "flagDrop";
        }

        if(mouseCurrentPosition == null){
            // the user just clicked the mouse
            checkIcon();
            refreshTipUp(false,false,false);
        }
        mousePrevPosition = mouseCurrentPosition;
        mouseCurrentPosition = {x: mouseX/window.innerWidth, y: mouseY/window.innerHeight}
    }
    if(!isMouseDown){
        if(movementStage == "begin"){
            movementStage = "center"
        }
        dropFlag = false;
        if(mouseCurrentPosition != null){
            switch(movementStage){
                case "center":
                    if(currentSetUpTipUp.geometry.supportSticks.rotation.z < .1){
                        movementStage = "end"
                    }
                    break;
                case "end":
                    if(currentSetUpTipUp.geometry.endStick.rotation.y > Math.PI - .5){
                        movementStage = "flagUp"
                    }
                    break;
                case "flagUp":
                    if(currentSetUpTipUp.geometry.flag.position.y > .45){
                        movementStage = "flagTurn"
                    }
                    break;
                case "flagTurn":
                    if(currentSetUpTipUp.geometry.flag.rotation.z > Math.PI - .1){
                        gameState = "hookMinnow"
                        movementStage = "done"
                    }
                    break;
                case "flagDrop":
                    movementStage = "flagTurn"
                    break;
            }
            if(movementStage != "done"){
                // the user just released the mouse
                refreshTipUp(movementStage=="center",movementStage=="end",movementStage=="flagUp" || movementStage=="flagTurn" || movementStage=="flagDrop");
            }
        }
        mousePrevPosition = null;
        mouseCurrentPosition = null;
        grabbingIconWorlPosOriginal = null;
    }
}

function refreshTipUp(showGrabIconCenterStick, showGrabIconEndStick, showGrabIconFlag){
    let originalRotation = currentSetUpTipUp.geometry.total.rotation;
    scene.remove(currentSetUpTipUp.geometry.total);
    currentSetUpTipUp = TipUps.initSetUpTipUp(
        cameraThree.position.x - distFromCamera*Math.sin(cameraThree.rotation.y), 
        cameraThree.position.z - distFromCamera*Math.cos(cameraThree.rotation.y), 
        cameraThree.position.y, 
        currentSetUpTipUp.geometry.supportSticks.rotation.z, 
        currentSetUpTipUp.geometry.endStick.rotation.y,
        currentSetUpTipUp.geometry.total.rotation.y, 
        0, // do not save the flag rotation because the flag pops up
        currentSetUpTipUp.geometry.flag.position.y,
        showGrabIconCenterStick, showGrabIconEndStick, showGrabIconFlag)
    currentSetUpTipUp.geometry.total.rotation.x = originalRotation.x;
    currentSetUpTipUp.geometry.total.rotation.y = originalRotation.y;
    currentSetUpTipUp.geometry.total.rotation.z = originalRotation.z;
}

function checkIcon(){
    currentSetUpTipUp.geometry.total.updateWorldMatrix(true, false);
    let worldIconPos = new THREE.Vector3();
    currentSetUpTipUp.geometry.icon.getWorldPosition(worldIconPos);
    
    let planeIntersection = findMouseIntersectionPoint(worldIconPos); // TODO make this a global method

    if(planeIntersection.distanceTo(worldIconPos) < setUpTipUpInteractionHitBox){
        grabbingIconWorlPosOriginal = worldIconPos;
        originalAngle = {center: currentSetUpTipUp.geometry.supportSticks.rotation.z, end: currentSetUpTipUp.geometry.endStick.rotation.y, flag: currentSetUpTipUp.geometry.flag.rotation.z}
    }
}

function handleIconGrab(){    
    switch(movementStage){
        case "center":
            handleCenterGrab();
            break;
        case "end":
            handleEndGrab();
            break;
        case "flagUp":
            handleFlagUp();
            break;
        case "flagTurn":
            handleFlagTurn();
            break;
    }
}

function handleCenterGrab(){
    let normal = new THREE.Vector3(0, 0, 1).transformDirection(
        currentSetUpTipUp.geometry.total.matrixWorld
    );
    let grabbingPoint = findMouseIntersectionPoint(grabbingIconWorlPosOriginal, normal);
    let pivotPoint = new THREE.Vector3();

    currentSetUpTipUp.geometry.supportSticks.getWorldPosition(pivotPoint);
    let angle = getAngle(pivotPoint, grabbingIconWorlPosOriginal, grabbingPoint, normal)
    let finalAngle = angle + originalAngle.center;
    if(finalAngle > Math.PI/2){
        finalAngle = Math.PI/2;
    }else if(finalAngle < 0){
        finalAngle = 0;
    }
    currentSetUpTipUp.geometry.supportSticks.rotation.z = finalAngle;
}

function handleEndGrab(){
    let normal = new THREE.Vector3(0, 1, 0).transformDirection(
        currentSetUpTipUp.geometry.total.matrixWorld
    );
    let grabbingPoint = findMouseIntersectionPoint(grabbingIconWorlPosOriginal, normal);
    let pivotPoint = new THREE.Vector3();
    currentSetUpTipUp.geometry.endStick.getWorldPosition(pivotPoint);
    let angle = getAngle(pivotPoint, grabbingIconWorlPosOriginal, grabbingPoint, normal)
    let finalAngle = angle + originalAngle.end;
    if(finalAngle < Math.PI/2){
        finalAngle = Math.PI/2;
    }else if(finalAngle > Math.PI){
        finalAngle = Math.PI;
    }
    currentSetUpTipUp.geometry.endStick.rotation.y = finalAngle;
}

function handleFlagUp(){
    let newHorPoint = cameraThree.position.clone();
    newHorPoint.x = cameraThree.position.x - distFromCamera*Math.cos(cameraThree.rotation.y); 
    newHorPoint.z = cameraThree.position.z - distFromCamera*Math.sin(cameraThree.rotation.y);

    let horizontalPlanePs = {p1: cameraThree.position.clone(), 
        p2: newHorPoint,
        p3: findMouseIntersectionPoint(grabbingIconWorlPosOriginal)
    };
    
    let newVertPoint = cameraThree.position.clone();
    newVertPoint.y += 1;

    let verticalPlanePs = {p1: cameraThree.position.clone(), 
        p2: newVertPoint,
        p3: findMouseIntersectionPoint(grabbingIconWorlPosOriginal)
    }
    
    let horizontalPlane = new THREE.Plane().setFromCoplanarPoints(horizontalPlanePs.p1, horizontalPlanePs.p2, horizontalPlanePs.p3)
    let verticalPlane = new THREE.Plane().setFromCoplanarPoints(verticalPlanePs.p1, verticalPlanePs.p2, verticalPlanePs.p3)

    let lineDir = new THREE.Vector3().subVectors(currentSetUpTipUp.geometry.total.position.clone(), grabbingIconWorlPosOriginal).normalize();
    let wireLine = new THREE.Line3(
        grabbingIconWorlPosOriginal.clone().addScaledVector(lineDir, -10000),
        grabbingIconWorlPosOriginal.clone().addScaledVector(lineDir, 10000)
    );

    let horHit = new THREE.Vector3();
    horizontalPlane.intersectLine(wireLine, horHit);

    let vertHit = new THREE.Vector3();
    verticalPlane.intersectLine(wireLine, vertHit);

    let horHitNorm = new THREE.Vector3().subVectors(horHit.clone(), currentSetUpTipUp.geometry.total.position.clone());
    let vertHitNorm = new THREE.Vector3().subVectors(vertHit.clone(), currentSetUpTipUp.geometry.total.position.clone());
    
    let lengthFromOrigin = Math.max(horHitNorm.length(), vertHitNorm.length())

    let flagBase = lengthFromOrigin - .45;

    if(flagBase < 0){
        flagBase = 0;
        // todo remove .5 and change to use config
    }else if(flagBase > .5){
        flagBase = .5;
    }

    currentSetUpTipUp.geometry.flag.position.y = flagBase;
}

function handleFlagTurn(){
    let normal = new THREE.Vector3(0, 0, 1).transformDirection(
        currentSetUpTipUp.geometry.total.matrixWorld
    );
    let grabbingPoint = findMouseIntersectionPoint(grabbingIconWorlPosOriginal, normal);
    let pivotPoint = new THREE.Vector3();
    currentSetUpTipUp.geometry.flag.getWorldPosition(pivotPoint);
    let angle = getAngle(pivotPoint, grabbingIconWorlPosOriginal, grabbingPoint, normal);
    let finalAngle = angle + originalAngle.flag;

    if(finalAngle < 0){
        // finalAngleFt never gets above pi it wraps to -pi
        if(finalAngle < -3){
            dropFlag = true;
        }
        finalAngle = 0;
    }
    currentSetUpTipUp.geometry.flag.rotation.z = finalAngle;
}

function getAngle(pivot, iconPoint, mousePoint, normal){
    let vectorA = new THREE.Vector3().subVectors(pivot.clone(), iconPoint.clone());
    let vectorB = new THREE.Vector3().subVectors(pivot.clone(), mousePoint.clone()); 
    // angleto does not give direction
    let angle = vectorB.angleTo(vectorA);
    let cross = new THREE.Vector3().crossVectors(vectorA, vectorB);
    let sign =  Math.sign(cross.dot(normal.clone())) || 1;
    return sign === 0 ? angle : angle * sign;
}

function findMouseIntersectionPoint(refPoint, normal = null){
    refPoint = refPoint.clone();
    if(normal == null){
        normal = new THREE.Vector3(); // create once an reuse it
        normal.subVectors(refPoint, cameraThree.position ).normalize();
    } 

    let iconPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, refPoint);

    // use raycasting to get mouse position
    let mouse2D = new THREE.Vector2();
    mouse2D.x = (mouseX / window.innerWidth) * 2 - 1;
    mouse2D.y = -(mouseY / window.innerHeight) * 2 + 1;
    let raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse2D, cameraThree);
    let planeIntersection = new THREE.Vector3();
    // find the intersection and store in planeIntersection
    raycaster.ray.intersectPlane(iconPlane, planeIntersection);

    return planeIntersection;
}
