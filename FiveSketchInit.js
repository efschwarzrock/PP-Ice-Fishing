function setup(){
    createCanvas(window.innerWidth, window.innerHeight);
}

function draw(){
    // remove the last frame
    erase();
    fill('#000000');
    rectMode(CORNER); 
    rect(0, 0, window.innerWidth, window.innerHeight);
    noErase();

    // draw stuff
    renderGameStateFive();
}