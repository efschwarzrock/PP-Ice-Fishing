let plaqueFontSize = 20*window.innerHeight/551;
let wasMouseUp = false;

function finalizeFishCaughtPlaque(){
    holesBeingSetup = [{x: tipUpReelingIn.x, z: tipUpReelingIn.z, 
        tipUp: tipUpReelingIn, isBaited: false, isScooped: true, wasPreviouslySetUp: true}];
    tipUpReelingIn = null;
    wasMouseUp = false;
}

function drawFishCaughtPlaque(){
    if(!isMouseDown){
        wasMouseUp = true;
    }
    if(tipUpReelingIn.fishOn.isHooked){
        drawFishLandedPlaque();
    }else{
        drawFissMissedPlaque();
    }
}

function drawFissMissedPlaque(){
    fill('#cbc982');
    rectMode(CENTER);
    noStroke();
    rect(window.innerWidth/2, window.innerHeight/2, window.innerWidth/4, window.innerHeight/4);
    fill('#000000');
    textSize(plaqueFontSize);
    text("Fish Got Away :(", window.innerWidth*3/8 + plaqueFontSize/2, window.innerHeight*3/8 + plaqueFontSize);

    fill('#bb0000');
    text("Done", window.innerWidth*3/8 + plaqueFontSize/2, window.innerHeight*3/8 + 6*plaqueFontSize);

    if(isMouseDown && wasMouseUp
        && mouseX >= window.innerWidth*3/8 + plaqueFontSize/3 
        && mouseX <= window.innerWidth*3/8 + 3.5*plaqueFontSize
        && mouseY <= window.innerHeight*3/8 + 6.2*plaqueFontSize
        && mouseY >= window.innerHeight*3/8 + 4.8*plaqueFontSize){
            gameState = "hookMinnow";
    }
}

function drawFishLandedPlaque(){
    fill('#cbc982');
    rectMode(CENTER);
    noStroke();
    rect(window.innerWidth/2, window.innerHeight/2, window.innerWidth*.4, window.innerHeight/3);
    fill('#000000');
    textSize(plaqueFontSize);
    let TopRow = tipUpReelingIn.fishOn.name + " Caught!!";
    let MidRow = "Length: " + Math.floor(tipUpReelingIn.fishOn.lengthIn/12) + "'" + tipUpReelingIn.fishOn.lengthIn%12 + '"';
    let BottomRow = "Weight: "+ Math.floor(tipUpReelingIn.fishOn.weightOz/16) + "lbs" + tipUpReelingIn.fishOn.weightOz%16 + 'oz';
    
    let textX = window.innerWidth*.3 + plaqueFontSize/2;
    text(TopRow, textX, window.innerHeight*3/8 + plaqueFontSize);
    text(MidRow, textX, window.innerHeight*3/8 + 3*plaqueFontSize);
    text(BottomRow, textX, window.innerHeight*3/8 + 4*plaqueFontSize);

    fill('#bb0000');
    text("Done", textX, window.innerHeight*3/8 + 6*plaqueFontSize);

    displayFish(textX);

    if(isMouseDown && wasMouseUp
        && mouseX >= textX + plaqueFontSize/3 
        && mouseX <= textX + 3*plaqueFontSize
        && mouseY <= window.innerHeight*3/8 + 6.2*plaqueFontSize
        && mouseY >= window.innerHeight*3/8 + 4.8*plaqueFontSize){
            gameState = "hookMinnow";
    }
}

function displayFish(textX){
    let fishType = tipUpReelingIn.fishOn.name;
    let fishLength = tipUpReelingIn.fishOn.lengthIn;
    let fishWeight = tipUpReelingIn.fishOn.weightOz;

    let picWidth = fishLength*plaqueFontSize*.8;
    let picHeight = 0;
    let fishPic = null;
    switch(fishType){
        case "Yellow Perch":
            // height scale = (picH/picW)*(AvgL/AvgW)*(picWidth/fishLength)
            let perchWeightScale = (61/145)*(8/6)*(picWidth/fishLength);
            picHeight = fishWeight*perchWeightScale;
            fishPic = perchImg;
            break;
        case "Bass":
            let bassWeightScale = (890/1400)*(14/14)*(picWidth/fishLength);
            picHeight = fishWeight*bassWeightScale;
            fishPic = bassImg;
            break;
        case "Rainbow Trout":
            let rainbowTroutWeightScale = (586/1700)*(13/10)*(picWidth/fishLength);
            picHeight = fishWeight*rainbowTroutWeightScale;
            fishPic = rainbowTroutImg;
            break;
    }
    
    image(fishPic, Math.max((window.innerWidth*.57)-picWidth/2, textX + plaqueFontSize*8) , (window.innerHeight-picHeight)/2, picWidth, picHeight);

}