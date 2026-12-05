import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

export function initMouseControls(){
    controls = new PointerLockControls(cameraThree, renderer.domElement);
}