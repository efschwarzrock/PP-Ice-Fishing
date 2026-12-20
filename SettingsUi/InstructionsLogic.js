let biteSettingsHeldDown = false;
let debugSettingsHeldDown = false;

function initSettings(){
    stopMouseControls();
    let biteXPercent = (-1/(biteChanceScale+0.2) + 5)/5;
    biteX = minLineX + biteXPercent*(maxLineX-minLineX);
}

function tryOpenSettings(){
    let distFromCenter = Math.sqrt((mouseX - settingX)**2 + (mouseY - settingY)**2);
    if(distFromCenter <= settingOuterRadius){
        if(gameState == "settings"){
            gameState = "main"
        }else{
            gameState = "settings"
        }
    }
}

function handleSettingsClick(){
    if(mouseX > biteX-fontSize/2 
        && mouseX < biteX+fontSize/2 
        && mouseY > biteLineY-fontSize/2 
        && mouseY < biteLineY+fontSize/2){
        biteSettingsHeldDown = true;
    }

    if(mouseX > debugX-fontSize/2 
        && mouseX < debugX+fontSize/2 
        && mouseY > debugLineY-fontSize/2 
        && mouseY < debugLineY+fontSize/2){
        debugSettingsHeldDown = true;
    }

    if(mouseX > instructionBox.x-instructionBox.width/2 
        && mouseX < instructionBox.x+instructionBox.width/2 
        && mouseY > instructionBox.y-instructionBox.width/2 
        && mouseY < instructionBox.y+instructionBox.width/2){
        isInstructionsOff = !isInstructionsOff;
    }
}

function animateSettings(){
    if(isMouseDown){
        if(biteSettingsHeldDown){
            handleBiteSettingsMove();
        }

        if(debugSettingsHeldDown){
            handleDebugSettingsMove();
        }
    }else{
        biteSettingsHeldDown = false;
        debugSettingsHeldDown = false;
    }
}

function handleBiteSettingsMove(){
    biteX = mouseX;
    if(biteX < minLineX){
        biteX = minLineX;
    }else if(biteX > maxLineX){
        biteX = maxLineX;
    }
    let biteXPercent = (biteX-minLineX)/(maxLineX-minLineX);

    biteChanceScale = (-1/(5*biteXPercent - 5))-0.2;
    if(biteXPercent == 1){
        biteChanceScale = 1000000
    }
}

function handleDebugSettingsMove(){
    debugX = mouseX;
    if(debugX < minLineX){
        debugX = minLineX;
    }else if(debugX > maxLineX){
        debugX = maxLineX;
    }
}
