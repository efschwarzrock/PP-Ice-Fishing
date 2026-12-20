// Use font size to scale everything
let fontSize = 20*window.innerHeight/551;
let minLineX = window.innerWidth/2-10*fontSize, maxLineX = window.innerWidth/2+10*fontSize;
let biteLineY = window.innerHeight/2+1*fontSize-fontSize/12, debugLineY = window.innerHeight/2+9*fontSize-fontSize/12;
let biteX = 0, debugX = window.innerWidth/2, debugVal = 0;
let instructionBox = {x: window.innerWidth/2, y: window.innerHeight/2-6*fontSize, width: fontSize};

// Data
let isInstructionsOff = false;

// configs
let gearToothHeight = fontSize*1.5;
let settingX = gearToothHeight;
let settingY = gearToothHeight;
let settingOuterRadius = gearToothHeight*8/5;

function drawMainInstructions(){
    if(isInstructionsOff){
        return;
    }
    fill('#000000');
    textSize(fontSize);
    text('WASD to move', window.innerWidth/4-(4*fontSize), 5+fontSize);
    text('P to drill hole', window.innerWidth*3/4-(5*fontSize), 5+fontSize);
}

function drawWalkForwardInstructions(){
    if( isInstructionsOff ){
        return;
    }
    fill('#000000');
    textSize(fontSize);
    text('AD to turn left/right when walking forward', window.innerWidth/2-(10*fontSize), 5+fontSize);
}

function drawDrillingInstructions(){
    if(isInstructionsOff){
        return;
    }
    fill('#000000');
    textSize(fontSize);
    text('W', drillCenterWindowCords.x-fontSize/2, drillCenterWindowCords.y+fontSize/3-fontSize);
    text('A', drillCenterWindowCords.x-fontSize/2-fontSize, drillCenterWindowCords.y+fontSize/3);
    text('D', drillCenterWindowCords.x-fontSize/2+fontSize, drillCenterWindowCords.y+fontSize/3);
    text('S', drillCenterWindowCords.x-fontSize/2, drillCenterWindowCords.y+fontSize/3+fontSize);
    text('O to exit', window.innerWidth/2-1.5*fontSize, 5+fontSize);
    if(drillRotationsRadians < .2){
        noFill();
        strokeWeight(10);
        stroke('#000000');
        arc(drillCenterWindowCords.x, drillCenterWindowCords.y, fontSize*10, fontSize*10, -HALF_PI*3/2, -HALF_PI/2);
        line(drillCenterWindowCords.x+fontSize*4*Math.sin(-HALF_PI*3/2-.1), 
            drillCenterWindowCords.y+fontSize*4*Math.cos(-HALF_PI*3/2-.1), 
            drillCenterWindowCords.x+fontSize*5*Math.sin(-HALF_PI*3/2), 
            drillCenterWindowCords.y+fontSize*5*Math.cos(-HALF_PI*3/2));
        line(drillCenterWindowCords.x+fontSize*6*Math.sin(-HALF_PI*3/2-.1), 
            drillCenterWindowCords.y+fontSize*6*Math.cos(-HALF_PI*3/2-.1), 
            drillCenterWindowCords.x+fontSize*5*Math.sin(-HALF_PI*3/2), 
            drillCenterWindowCords.y+fontSize*5*Math.cos(-HALF_PI*3/2));
    }
}

function drawReelingInstructions(){
    if(isInstructionsOff){
        return;
    }
    fill('#ffffff');
    textSize(fontSize);
    text('Tension',  window.innerWidth*.91, 3.7*fontSize);
    text('Set the hook and pull the fish in, but mind the tension', window.innerWidth/2-10*fontSize, fontSize*1.2);
    text('Space to hold line', window.innerWidth/2-2*fontSize, fontSize*2.4);
}

function drawHookingInstructions(){
    if(isInstructionsOff){
        return;
    }
    fill('#ffffff');
    textSize(fontSize);
    text('Hook up through the center band, do not let the hook tip slip out',  window.innerWidth*.3, 2.7*fontSize);
    text('O to exit early', window.innerWidth/2-2*fontSize, fontSize*4.4);
}

function drawHookingInstructions(){
    if(isInstructionsOff){
        return;
    }
    fill('#ffffff');
    textSize(fontSize);
    text('Click to scoop',  window.innerWidth/2-2*fontSize, 2.7*fontSize);
    text('O to exit early', window.innerWidth/2-2*fontSize, fontSize*4.4);
}

function drawSettingsMenu(){
    fill('#4864a4');
    rectMode(CORNER);
    noStroke();
    rect(0,0,window.innerWidth,window.innerHeight);
    
    // lines
    fill('#ababab');
    rect(minLineX, biteLineY, maxLineX-minLineX, fontSize/6);
    rect(minLineX, debugLineY, maxLineX-minLineX, fontSize/6);

    // clickable boxes
    fill('#474747');
    rectMode(CENTER);
    rect(biteX, biteLineY, fontSize, fontSize);
    rect(debugX, debugLineY, fontSize, fontSize);

    strokeWeight(fontSize/10);
    stroke('#000000');
    if(isInstructionsOff){
        fill('#ff0000')
    }else{
        fill('#00ff00')
    }
    rect(instructionBox.x, instructionBox.y, instructionBox.width, instructionBox.width);

    noStroke();
    fill('#000000');
    textSize(fontSize);
    text('Instructions', window.innerWidth/2-2.3*fontSize, window.innerHeight/2-7*fontSize);
    text('Bite Rate', window.innerWidth/2-2*fontSize, window.innerHeight/2-1.5*fontSize);
    text('Bad', window.innerWidth/2-11*fontSize, window.innerHeight/2);
    text('Good', window.innerWidth/2+8.7*fontSize, window.innerHeight/2);
    text('Realistic', window.innerWidth/2-1.9*fontSize, window.innerHeight/2);
    text(biteChanceScale, window.innerWidth/2-.7*fontSize, window.innerHeight/2+2.5*fontSize);
    text('Debuging', window.innerWidth/2-2*fontSize, window.innerHeight/2+8*fontSize);
    text(debugVal, window.innerWidth/2-.7*fontSize, window.innerHeight/2+10.5*fontSize);
    
}

function drawSettingsIcon(showExit){
    let gearToothWidth = gearToothHeight/6;
    let gearRadius = gearToothWidth/3;
    let outerColor = '#8e8e8e';

    noStroke();
    fill(outerColor)
    circle(settingX, settingY, settingOuterRadius)

    if(showExit){
        fill('#730707')
        rotatedRect(settingX, settingY, gearToothWidth, gearToothHeight, gearRadius, Math.PI/4);
        rotatedRect(settingX, settingY, gearToothWidth, gearToothHeight, gearRadius, Math.PI*3/4);
        return;
    }

    fill('#404040')
    rotatedRect(settingX, settingY, gearToothWidth, gearToothHeight, gearRadius, 0);
    rotatedRect(settingX, settingY, gearToothWidth, gearToothHeight, gearRadius, Math.PI/2);
    rotatedRect(settingX, settingY, gearToothWidth, gearToothHeight, gearRadius, Math.PI/4);
    rotatedRect(settingX, settingY, gearToothWidth, gearToothHeight, gearRadius, Math.PI*3/4);
    circle(settingX, settingY, gearToothHeight*3/4)

    fill(outerColor)
    circle(settingX, settingY, gearToothHeight*2/5)

}

function rotatedRect(x, y, w, h, r, a){
    push();
    translate(x, y); // Move origin (0, 0) to the desired center
    rotate(a);      // Rotate around the new origin
    rectMode(CENTER);   // Draw rectangle centered at (0, 0)
    rect(0, 0, w, h, r);
    pop();
}

function drawCrossHairs(){
    fill('#000000');
    rectMode(CENTER);
    noStroke();
    rect(window.innerWidth/2, window.innerHeight/2, fontSize/10, fontSize);
    rect(window.innerWidth/2, window.innerHeight/2, fontSize, fontSize/10);
}
