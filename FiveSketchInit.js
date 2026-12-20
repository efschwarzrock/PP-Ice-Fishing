async function setup(){
    perchImg = await loadImage('Images/Perch.png');
    bassImg = await loadImage('Images/Bass.png');
    rainbowTroutImg = await loadImage('Images/RainbowTrout.png');
    createCanvas(window.innerWidth, window.innerHeight);
}

function draw(){
    if(gameState != oldGameState){
        handleChangeGameStateFive();
    }
    // remove the last frame
    erase();
    fill('#000000');
    rectMode(CORNER); 
    rect(0, 0, window.innerWidth, window.innerHeight);
    noErase();

    // draw stuff
    renderGameStateFive();
}