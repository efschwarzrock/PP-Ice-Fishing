// Configs
let hookWidth = heightScale*1/5, hookTipRelY = 2*heightScale, hookTipRelX = -1*heightScale;
let hookRelCom = {x: hookTipRelX*0.1, y: hookTipRelY};
let hookPointness = hookWidth*2;
let hookWeight = 3, mouseForceScale = .1, frictionForce = 30, minnowResistance = .7, hookAngularInertia = 1, timeStep = .01;
let minnowHitBox = {x: widthScale*5- heightScale*.55, y: heightScale*4, w: heightScale*1.1, h: heightScale*2, exitHeight: heightScale*.1};
// Data
// angle 0 is in the positive y direction(down)
let hook = {x: null, y: null, angle: 0, angleVelocity: 0}, previousVelocity = {x: 0, y: 0};
let hookEntered = false, hookIn = false, hookExit = false;


function initMinnowHooking(){
    hookEntered = false;
    hookIn = false;
    hookExit = false;
    hook = {x: null, y: null, angle: 0, angleVelocity: 0};
    previousVelocity = {x: 0, y: 0};
    stopMouseControls();
}

function drawMinnowHooking(){
    fill('#20555d');
    rectMode(CORNER);
    noStroke();
    rect(0, 0, window.innerWidth, window.innerHeight);

    checkHitBoxes();    

    moveHook();

    drawMinnow();
    drawHook();

    if(hookEntered && hookExit){
        gameState = "main";
        holesBeingSetup[0].isBaited = true;
    }
    if(keysPressed.includes('KeyO')){
        gameState = "main";
        holesBeingSetup = [];
    }
}

function drawMinnow(){
    fill('#c1b8d7');
    ellipse(minnowHitBox.x+minnowHitBox.w/2, minnowHitBox.y+minnowHitBox.h/2, minnowHitBox.h*5, minnowHitBox.h);
    triangle(minnowHitBox.x+minnowHitBox.w/2+minnowHitBox.h*1, minnowHitBox.y+minnowHitBox.h/2, 
        minnowHitBox.x+minnowHitBox.h*4, minnowHitBox.y,
    minnowHitBox.x+minnowHitBox.h*4, minnowHitBox.y + minnowHitBox.h);

    fill('#232228');
    noStroke();
    rect(minnowHitBox.x,minnowHitBox.y, minnowHitBox.w, minnowHitBox.h);
    circle(minnowHitBox.x - minnowHitBox.h*1.6, minnowHitBox.y + minnowHitBox.h/3, minnowHitBox.h/3)
    
}

function drawHook(){
    let hookSin = Math.sin(hook.angle);
    let hookCos = Math.cos(hook.angle);

    fill('#767777');
    noStroke();
    let hookPoint = rotatePoint(hookTipRelX, hookTipRelY, hookSin, hookCos);
    let basePointA = rotatePoint(hookTipRelX+hookWidth/2, hookTipRelY+hookPointness, hookSin, hookCos);
    let basePointB = rotatePoint(hookTipRelX-hookWidth/2, hookTipRelY+hookPointness, hookSin, hookCos);
    triangle(hook.x + hookPoint.x, hook.y + hookPoint.y,
        hook.x + basePointA.x, hook.y + basePointA.y,
        hook.x + basePointB.x, hook.y + basePointB.y);

    noFill();
    stroke('#767777');
    strokeWeight(hookWidth*3/4);    
    circle(hook.x, hook.y, 2*hookWidth);

    strokeWeight(hookWidth);
    let lineEndpoint = rotatePoint(0, hookTipRelY+hookPointness, hookSin, hookCos);
    let lineOffset= rotatePoint(0, hookWidth*1.2, hookSin, hookCos);
    line(hook.x + lineOffset.x, hook.y + lineOffset.y, hook.x + lineEndpoint.x, hook.y + lineEndpoint.y);
    let arcCenter = rotatePoint(hookTipRelX/2, hookTipRelY+hookPointness, hookSin, hookCos);
    arc(hook.x + arcCenter.x, hook.y + arcCenter.y, -hookTipRelX, -hookTipRelX, hook.angle, hook.angle+Math.PI)
}

function checkHitBoxes(){
    let hookSin = Math.sin(hook.angle);
    let hookCos = Math.cos(hook.angle);
    let hookPoint = rotatePoint(hookTipRelX, hookTipRelY, hookSin, hookCos);
    hookPoint.x += hook.x
    hookPoint.y += hook.y

    // check minnow
    if(hookPoint.x > minnowHitBox.x 
        && hookPoint.y > minnowHitBox.y 
        && hookPoint.x < minnowHitBox.x + minnowHitBox.w 
        && hookPoint.y < minnowHitBox.y + minnowHitBox.h ){
        hookIn = true;
    }else{
        hookEntered = false;
        hookIn = false;
    }

    // check if they entered the minnow
    if(hookPoint.x > minnowHitBox.x 
        && hookPoint.y > minnowHitBox.y+minnowHitBox.h 
        && hookPoint.x < minnowHitBox.x + minnowHitBox.w 
        && hookPoint.y < minnowHitBox.y + minnowHitBox.h + 10*minnowHitBox.exitHeight){
        hookEntered = true;
    }

    // check if they exited the minnow
    if(hookPoint.x > minnowHitBox.x 
        && hookPoint.y > minnowHitBox.y- 10*minnowHitBox.exitHeight 
        && hookPoint.x < minnowHitBox.x + minnowHitBox.w 
        && hookPoint.y < minnowHitBox.y + minnowHitBox.exitHeight){
        hookExit = true;
    }else{
        hookExit = false;
    }

}

function moveHook(){
    let hookSin = Math.sin(hook.angle);
    let hookCos = Math.cos(hook.angle);
    let moveX = hook.x - mouseX;
    let moveY = hook.y - mouseY;
    let gravetyForce = {x: hook.x, y: hook.y, fx: 0, fy: -hookWeight};
    if(hook.x == null){
        moveX = 0;
        moveY = 0;
        hook.x = 0;
        hook.y = 0;
        gravetyForce.fy = 0;
        gravetyForce.x = 0;
        gravetyForce.y = 0;
    }

    let hookCom = rotatePoint(hookRelCom.x, hookRelCom.y, hookSin, hookCos);
    hookCom.x += hook.x;
    hookCom.y += hook.y;
    let hookRelPoint = rotatePoint(hookTipRelX, hookTipRelY, hookSin, hookCos);
    hookRelPoint.x += hook.x;
    hookRelPoint.y += hook.y;

    // no gravety when inside
    if(hookIn && hookEntered){
        gravetyForce.fy = 0;
    }
    let gravetyAngleForce = getAngleForceAceleration(hookCom, gravetyForce);


    let forceLinear = {x: hook.x, y: hook.y, fx: moveX-previousVelocity.x, fy: moveY-previousVelocity.y};
    let mouseTorque = getAngleForceAceleration(hookCom, forceLinear);
    let mouseAngleForce = -1*mouseTorque*mouseForceScale;


    let frictionAngleForce = 0;
    if(hook.angleVelocity > 0){
        frictionAngleForce = -1*frictionForce;
    }else if(hook.angleVelocity < 0){
        frictionAngleForce = frictionForce;
    }
    
    let minnowResistanceForce = {x: hookRelPoint.x, y: hookRelPoint.y, fx: 0, fy: minnowResistance*moveY};
    // do not apply resistance if hookis not in, or the hook is moving down, or the hook has not entered
    if(!hookIn || moveY <= 0 || !hookEntered){
        minnowResistanceForce.fy = 0;
    }
    let minnowResistanceAngleForce = getAngleForceAceleration(hookCom, minnowResistanceForce);
    
    let totalAngleForce = mouseAngleForce + gravetyAngleForce + frictionAngleForce + minnowResistanceAngleForce;

    let preAngleVelocity = hook.angleVelocity;
    hook.angleVelocity += totalAngleForce*timeStep/hookAngularInertia;
    if(Math.sign(preAngleVelocity) != Math.sign(hook.angleVelocity) && preAngleVelocity != 0){
        hook.angleVelocity = 0;
    }

    hook.angle += hook.angleVelocity*timeStep;
    
    hook.x = mouseX;
    hook.y = mouseY;
}

function getAngleForceAceleration(com, force){
    let distance = Math.sqrt((com.x-force.x)**2 + (com.y-force.y)**2);
    let forceMag = Math.sqrt((force.fx)**2 + (force.fy)**2);

    let comAngle = Math.atan2(force.y-com.y, force.x-com.x);
    let forceAngle = Math.atan2(force.fy, force.fx);

    let tanAngle = Math.PI/2 - (forceAngle-comAngle);

    return forceMag*Math.cos(tanAngle)*distance;
}
