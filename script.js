const laneNames=["Lane A (North)","Lane B (South)","Lane C (East)","Lane D (West)"];
const directions=["NORTH","SOUTH","EAST","WEST"];
const lanesContainer=document.getElementById("lanes");
laneNames.forEach((name,index)=>{
  lanesContainer.insertAdjacentHTML("beforeend",`
    <div class="lane">
      <div class="lane-header"><h3>${name}</h3><span class="lane-code">${directions[index]}</span></div>
      <label class="field-label" for="vehicles-${index}">Number of vehicles</label>
      <input id="vehicles-${index}" type="number" min="0" step="1" value="0" placeholder="Enter vehicle count">
      <label class="checkbox"><input id="emergency-${index}" type="checkbox"> Emergency / Ambulance detected</label>
    </div>`);
});
function calculatePriority(lane){return lane.emergency?1000+lane.vehicleCount:lane.vehicleCount}
document.getElementById("optimizeBtn").addEventListener("click",()=>{
  const lanes=laneNames.map((name,index)=>{
    const vehicleCount=Math.max(0,Number(document.getElementById(`vehicles-${index}`).value)||0);
    const emergency=document.getElementById(`emergency-${index}`).checked;
    return{name,vehicleCount,emergency,priorityScore:calculatePriority({vehicleCount,emergency})};
  });
  const emergencyCount=lanes.filter(l=>l.emergency).length;
  const totalVehicles=lanes.reduce((sum,l)=>sum+l.vehicleCount,0);
  document.getElementById("summaryBadge").textContent=`${totalVehicles} VEHICLES • ${emergencyCount} EMERGENCY`;
  document.getElementById("statusGrid").innerHTML=lanes.map(lane=>`
    <div class="result ${lane.emergency?"emergency":"normal"}">
      <div class="result-top"><h3>${lane.name}</h3><span class="result-state">${lane.emergency?"EMERGENCY":"NORMAL"}</span></div>
      <div class="result-meta"><span>Vehicles <strong>${lane.vehicleCount}</strong></span><span>Priority <strong>${lane.emergency?"Critical":"Standard"}</strong></span></div>
      <div class="score-row"><div class="score">${lane.priorityScore}</div><div class="score-caption">PRIORITY SCORE</div></div>
    </div>`).join("");
  const sorted=[...lanes].sort((a,b)=>b.priorityScore-a.priorityScore);
  document.getElementById("sequence").innerHTML=sorted.map((lane,index)=>{
    const reason=lane.emergency?"Emergency vehicle receives highest priority.":lane.vehicleCount>0?"Cleared according to vehicle density.":"No traffic detected in this lane.";
    return `<div class="step"><div class="step-number">${index+1}</div><div class="step-main"><strong>GREEN LIGHT → ${lane.name}</strong><span class="muted">Priority ${lane.priorityScore} • ${lane.vehicleCount} vehicles • ${reason}</span></div><span class="go-tag">CLEAR</span></div>`;
  }).join("");
  document.getElementById("statusSection").classList.remove("hidden");
  document.getElementById("sequenceSection").classList.remove("hidden");
  document.getElementById("statusSection").scrollIntoView({behavior:"smooth",block:"start"});
});