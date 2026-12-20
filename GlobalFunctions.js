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

function distance(xa, ya, xb, yb){
    return Math.sqrt((xb-xa)**2 + (yb-ya)**2);
}

// angle is in the positive Y
function rotatePoint(x, y, sin, cos){
    return {
        x: x*cos - y*sin,
        y: x*sin + y*cos
    }
}