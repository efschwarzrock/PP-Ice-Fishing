import * as GameStateLogic from './GameState/GameStateLogicThree.js'

export function initUserInput(){
    // Set up user input
    //document.addEventListener( 'mousemove', onPointerMove );
    document.addEventListener( 'keydown', onKeydown );
    document.addEventListener( 'keyup', onKeyup );
    document.addEventListener( 'mousedown', onClick );
    document.addEventListener( 'mouseup', (event) => {
        isMouseDown = false;
    } );
    document.addEventListener( 'mousemove', (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
    } );

    keysPressed=[];
}

function onKeydown(event){
    if(!keysPressed.includes(event.code)){
        keysPressed.push(event.code);
        GameStateLogic.handleKeyDownGameState(event.code);
    }   
}

function onKeyup(event){
    if(keysPressed.includes(event.code)){
        keysPressed = keysPressed.filter(i => i != event.code);
        GameStateLogic.handleKeyUpGameState(event.code);

    }
}

function onClick(event){
    isMouseDown = true;
    mouseX = event.clientX;
    mouseY = event.clientY;

    GameStateLogic.handleClickGameState();
}