const mapsLink = document.createElement('a')
mapsLink.href = '/google3d#'+new URLSearchParams({lat:p.y,lng:p.x,site:p.name})
mapsLink.target = '_blank'
mapsLink.rel = 'noopener'
mapsLink.textContent = 'Google 3D ↗'
mapsLink.style.cssText = 'display:inline-block;color:inherit;text-decoration:underline;padding:8px 0;font-size:14px'
info.append(mapsLink)
