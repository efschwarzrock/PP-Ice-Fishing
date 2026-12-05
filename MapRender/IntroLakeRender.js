import * as THREE from 'three';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

var crackMaterial = new LineMaterial( { linewidth: .02, color: "#aedbe2", worldUnits: true } );
var hillColor = "#9ec4c5";

export function AddInitalLake(){
    // SetSykColor
    renderer.setClearColor("#8f8fad");

    // Append Renderer to DOM
    document.body.appendChild( renderer.domElement );

    // Add lighting for hills
    let light = new THREE.DirectionalLight( 0xffffff, 3 );
    light.position.set( 0, 4000, 0 ).normalize();
    scene.add( light );

    // Create lake surface
    var lakeGeometry = new THREE.PlaneGeometry(1000,1000);
    var lakeMaterial = new THREE.MeshBasicMaterial( { color: "#20555d"} );
    var ground = new THREE.Mesh( lakeGeometry, lakeMaterial );
    ground.rotation.x = -Math.PI/2;
    ground.position.x = 0;
    ground.position.y = -1;
    ground.position.z = 0;

    scene.add( ground );

    // add cracks
    cracks.forEach((crack, i, c) => {
        var crackPoints = [];
        crack.forEach((point, i, c) => {
            crackPoints.push(new THREE.Vector3(point[0],-.9,point[1]))
        });

        var crackGeometry = new LineGeometry();
        crackGeometry.setFromPoints( crackPoints );
        var crack = new Line2( crackGeometry, crackMaterial );
        scene.add( crack );
    });

    // add hills
    // south
    addHill(0, -1.8, -500, 700, 20, 100, 0);

    // south west
    addHill(400, -1.8, -400, 300, 50, 100, -0.78);

    // south east
    addHill(-300, -1.8, -300, 300, 40, 100, 0.78);

    // east
    addHill(-500, -1.8, 200, 500, 20, 100, 1.6);

    // north
    addHill(0, -1.8, 500, 500, 30, 100, 0);

    // penisula(Update hot spot if change)
    addHill(-310, -.8, 300, 100, 5, 10, -.4, '#5d513f');

    // Island(Update hot spot if change)
    addHill(100, -.8, -150, 40, 5, 20, -1.1, '#b9ad9a');

    // north west
    addHill(450, -1.8, 450, 250, 100, 200, -.5);

    // west
    addHill(400, -1.8, 0, 400, 25, 100, 1.6);

    //testRender();
}

function addHill(x, y, z, xS, yS, zS, r, color = hillColor){
    let hillGeometry = new THREE.SphereGeometry(1, 16, 16);
    var hillMaterial = new THREE.MeshLambertMaterial({ color: color });
    let hill = new THREE.Mesh(hillGeometry, hillMaterial);
    hill.position.x = x;
    hill.position.y = y;
    hill.position.z = z;
    hill.scale.set(xS, yS, zS);
    hill.rotation.y = r
    scene.add(hill);
}

// TODO test method
function testRender(){
    let step = 5;
    let c1 = '#000000'
    let c2 = '#ffffff'
    for(let i = -500; i < -100; i += step){
        for(let j = 100; j < 500; j += step){
            var sqrGeometry = new THREE.PlaneGeometry(step,step);
            var sqrMaterial = new THREE.MeshBasicMaterial( { color: scaleColors(c1, c2, 20*getBiteChance({x: i, z: j})) } );
            var sqr = new THREE.Mesh( sqrGeometry, sqrMaterial );
            sqr.rotation.x = -Math.PI/2;
            sqr.position.x = i;
            sqr.position.y = -.9;
            sqr.position.z = j;

            scene.add( sqr );
        }
    }
}

// TODO test method
function scaleColors(c1, c2, percent){
    let c1r = parseInt(c1.replace('#', '').slice(0, 2), 16);
    let c2r = parseInt(c2.replace('#', '').slice(0, 2), 16);
    let c1g = parseInt(c1.replace('#', '').slice(2, 4), 16);
    let c2g = parseInt(c2.replace('#', '').slice(2, 4), 16);
    let c1b = parseInt(c1.replace('#', '').slice(4, 6), 16);
    let c2b = parseInt(c2.replace('#', '').slice(4, 6), 16);
    let rr = c1r-c2r;
    let gr = c1g-c2g;
    let br = c1b-c2b;
    let ra = percent*rr;
    let ga = percent*gr;
    let ba = percent*br;
    return '#' + [ra+c2r, ga+c2g, ba+c2b]
    .map(x => Math.max(0, Math.min(255, Math.round(x)))
      .toString(16)
      .padStart(2, '0'))
    .join('')
    
}