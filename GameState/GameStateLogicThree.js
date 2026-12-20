import * as IntroLakeRender from '../MapRender/IntroLakeRender.js';
import * as Drill from '../Drill/Drill.js';
import * as CameraControls from '../CameraControls/CameraControlsInit.js'
import * as UserInput from '../UserInput.js'
import * as TipUps from '../TipUps/TipUps.js'
import * as SetUpTipUps from '../TipUps/SetUpTipUps.js'

export function renderGameStateThree(){
    switch(gameState){
        case "main":
            movePlayerMain();
            break;
        case "walkForward":
            movePlayerWalkForward();
            break;
        case "drill":
            Drill.moveDrill();
            break;
        case "settings":
            animateSettings();
            break;
        case "setUpTipUp":
            SetUpTipUps.moveSetUpTipUp()
            break;
    }
}

// Initailizes and finalizes gameState and oldGameState respectivly
export function handleChangeGameState(){
    switch(oldGameState){
        case "start":
            UserInput.initUserInput();
            CameraControls.initMouseControls();
            initBites();
            initWalking();
            IntroLakeRender.AddInitalLake();
            break;
        case "drill":
            Drill.finalizeDrilling();
            break;
        case "settings":
            TipUps.reinitTipUps();
            break;
        case "setUpTipUp":
            SetUpTipUps.finalizeSetUpTipUp();
            break;
    }

    switch(gameState){
        case "drill":
            Drill.initializeDrilling();
            break;
        case "settings":
            initSettings();
            break;
        case "main":
            initMain();
            break;
        case "walkForward":
            initWalkForward();
            break;
        case "reelIn":
            initReelIn();
            break;
        case "setUpTipUp":
            SetUpTipUps.initializeSetUpTipUp();
            break;
    }

    //check tipup being setup
    TipUps.checkHolesBeingSetUp();
}

export function handleClickGameState(){
    switch(gameState){
        case "walkForward":
            TryClickCircle();
            tryOpenSettings();
            TipUps.handleAllTipUpClicks();
            break;
        case "settings":
            handleSettingsClick();
            tryOpenSettings();
            break;
        case "main":
            tryOpenSettings();
            TipUps.handleAllTipUpClicks();
            if(gameState == 'main'){
                tryStartMouseControls();
            }
            break;
        case "drill":
            tryOpenSettings();
            break;
        case "reelIn":
            handleReelClick();
            break;
        case "hookMinnow":
            tryOpenSettings();
            break;
        case "setUpTipUp":
            tryOpenSettings();
            break;
        case "scooping":
            tryOpenSettings();
            break;
    }
}

export function handleKeyDownGameState(key){
    switch(gameState){
        case "walkForward":
            handleWalkForwardKeyDown(key);
            break;
        case "main":
            handleMainKeyDown(key);
            break;
        case "drill":
            Drill.handleDrillKeyDown(key);
            break;
        
    }
}

export function handleKeyUpGameState(key){
    switch(gameState){
        case "walkForward":
            handleWalkForwardKeyUp(key);
            break;        
    }
}