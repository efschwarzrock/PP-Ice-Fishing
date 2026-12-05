let plaqueFontSize = 20*window.innerHeight/551;

function drawFishCaughtPlaque(){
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

    if(isMouseDown 
        && mouseX >= window.innerWidth*3/8 + plaqueFontSize/3 
        && mouseX <= window.innerWidth*3/8 + 3.5*plaqueFontSize
        && mouseY <= window.innerHeight*3/8 + 6.2*plaqueFontSize
        && mouseY >= window.innerHeight*3/8 + 4.8*plaqueFontSize){
            gameState = "main";
    }
}

function drawFishLandedPlaque(){
    fill('#cbc982');
    rectMode(CENTER);
    noStroke();
    rect(window.innerWidth/2, window.innerHeight/2, window.innerWidth/4, window.innerHeight/4);
    fill('#000000');
    textSize(plaqueFontSize);
    let TopRow = tipUpReelingIn.fishOn.name + " Caught!!";
    let MidRow = "Length: " + Math.floor(tipUpReelingIn.fishOn.lengthIn/12) + "'" + tipUpReelingIn.fishOn.lengthIn%12 + '"';
    let BottomRow = "Weight: "+ Math.floor(tipUpReelingIn.fishOn.weightOz/16) + "lbs" + tipUpReelingIn.fishOn.weightOz%16 + 'oz';
    text(TopRow, window.innerWidth*3/8 + plaqueFontSize/2, window.innerHeight*3/8 + plaqueFontSize);
    text(MidRow, window.innerWidth*3/8 + plaqueFontSize/2, window.innerHeight*3/8 + 3*plaqueFontSize);
    text(BottomRow, window.innerWidth*3/8 + plaqueFontSize/2, window.innerHeight*3/8 + 4*plaqueFontSize);

    fill('#bb0000');
    text("Done", window.innerWidth*3/8 + plaqueFontSize/2, window.innerHeight*3/8 + 6*plaqueFontSize);

    if(isMouseDown 
        && mouseX >= window.innerWidth*3/8 + plaqueFontSize/3 
        && mouseX <= window.innerWidth*3/8 + 3.5*plaqueFontSize
        && mouseY <= window.innerHeight*3/8 + 6.2*plaqueFontSize
        && mouseY >= window.innerHeight*3/8 + 4.8*plaqueFontSize){
            gameState = "main";
    }
}