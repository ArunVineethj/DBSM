/**
 * DBSM Hostel Room Allocation Algorithm
 * 
 * Rules:
 * 1. Gender Separation: Match Trainee Gender with Room Gender Type
 * 2. Capacity Limit: Fill rooms up to their max capacity
 * 3. Location Diversity: Mix trainees from different locations in each room
 * 4. Fair Distribution: Distribute trainees evenly across available rooms
 */

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Group trainees by location
 */
function groupByLocation(trainees) {
  const grouped = {};
  trainees.forEach(trainee => {
    if (!grouped[trainee.fromLocation]) {
      grouped[trainee.fromLocation] = [];
    }
    grouped[trainee.fromLocation].push(trainee);
  });
  return grouped;
}

/**
 * Distribute trainees across rooms with location diversity
 */
function distributeWithDiversity(trainees, rooms) {
  const allocations = [];
  
  // Initialize room allocations
  rooms.forEach(room => {
    allocations.push({
      room: room._id,
      roomNumber: room.roomNumber,
      roomName: room.roomName,
      capacity: room.capacity,
      genderType: room.genderType,
      assignedTrainees: []
    });
  });

  // Group trainees by location
  const locationGroups = groupByLocation(trainees);
  const locations = Object.keys(locationGroups);
  
  // Create a round-robin distribution queue
  // This ensures we cycle through locations evenly
  const distributionQueue = [];
  
  // Find the maximum number of trainees in any location
  const maxLocationSize = Math.max(...locations.map(loc => locationGroups[loc].length));
  
  // Build a queue that cycles through locations
  for (let i = 0; i < maxLocationSize; i++) {
    locations.forEach(location => {
      if (locationGroups[location][i]) {
        distributionQueue.push(locationGroups[location][i]);
      }
    });
  }
  
  // Shuffle the queue slightly to add randomness while maintaining diversity
  const shuffledQueue = shuffleArray(distributionQueue);
  
  // Distribute trainees to rooms
  let traineeIndex = 0;
  let roomIndex = 0;
  
  while (traineeIndex < shuffledQueue.length) {
    const currentRoom = allocations[roomIndex];
    
    // If current room is full, move to next room
    if (currentRoom.assignedTrainees.length >= currentRoom.capacity) {
      roomIndex++;
      
      // If all rooms are full, break
      if (roomIndex >= allocations.length) {
        break;
      }
      continue;
    }
    
    // Assign trainee to room
    const trainee = shuffledQueue[traineeIndex];
    currentRoom.assignedTrainees.push({
      trainee: trainee._id,
      name: trainee.name,
      fromLocation: trainee.fromLocation,
      gender: trainee.gender
    });
    
    traineeIndex++;
    
    // Move to next room for next trainee (round-robin)
    roomIndex = (roomIndex + 1) % allocations.length;
  }
  
  return {
    allocations,
    totalAllocated: traineeIndex,
    unallocated: shuffledQueue.slice(traineeIndex)
  };
}

/**
 * Main allocation function
 */
function generateRoomAllocation(trainees, rooms, durationDays) {
  // Separate trainees by gender
  const boysTrainees = trainees.filter(t => t.gender === 'Boys' && t.isActive);
  const girlsTrainees = trainees.filter(t => t.gender === 'Girls' && t.isActive);
  
  // Separate rooms by gender
  const boysRooms = rooms.filter(r => r.genderType === 'Boys' && r.isActive);
  const girlsRooms = rooms.filter(r => r.genderType === 'Girls' && r.isActive);
  
  // Calculate capacities
  const boysCapacity = boysRooms.reduce((sum, r) => sum + r.capacity, 0);
  const girlsCapacity = girlsRooms.reduce((sum, r) => sum + r.capacity, 0);
  
  // Check if we have enough capacity
  const warnings = [];
  
  if (boysTrainees.length > boysCapacity) {
    warnings.push(`Warning: ${boysTrainees.length} boys trainees but only ${boysCapacity} capacity in boys rooms`);
  }
  
  if (girlsTrainees.length > girlsCapacity) {
    warnings.push(`Warning: ${girlsTrainees.length} girls trainees but only ${girlsCapacity} capacity in girls rooms`);
  }
  
  // Allocate boys
  const boysAllocation = distributeWithDiversity(boysTrainees, boysRooms);
  
  // Allocate girls
  const girlsAllocation = distributeWithDiversity(girlsTrainees, girlsRooms);
  
  // Combine allocations
  const allAllocations = [...boysAllocation.allocations, ...girlsAllocation.allocations];
  
  // Calculate dates
  const allocationDate = new Date();
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + parseInt(durationDays));
  
  // Prepare result
  const result = {
    allocationDate,
    expiryDate,
    durationDays: parseInt(durationDays),
    allocations: allAllocations,
    totalTraineesAllocated: boysAllocation.totalAllocated + girlsAllocation.totalAllocated,
    totalRoomsUsed: allAllocations.filter(a => a.assignedTrainees.length > 0).length,
    boysAllocated: boysAllocation.totalAllocated,
    girlsAllocated: girlsAllocation.totalAllocated,
    unallocatedBoys: boysAllocation.unallocated,
    unallocatedGirls: girlsAllocation.unallocated,
    warnings,
    statistics: {
      totalTrainees: trainees.length,
      activeTrainees: boysTrainees.length + girlsTrainees.length,
      totalRooms: rooms.length,
      activeRooms: boysRooms.length + girlsRooms.length,
      totalCapacity: boysCapacity + girlsCapacity,
      utilizationRate: ((boysAllocation.totalAllocated + girlsAllocation.totalAllocated) / (boysCapacity + girlsCapacity) * 100).toFixed(2) + '%'
    }
  };
  
  return result;
}

module.exports = {
  generateRoomAllocation
};
