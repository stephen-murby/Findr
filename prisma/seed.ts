import { PrismaClient, EventType } from '@prisma/client';
import { addDays, addHours, subDays } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  const now = new Date();

  const [alice, bob, chloe] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: {
        email: 'alice@example.com',
        name: 'Alice Findr',
        image: 'https://avatars.githubusercontent.com/u/0000001?v=4'
      }
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        email: 'bob@example.com',
        name: 'Bob Explorer',
        image: 'https://avatars.githubusercontent.com/u/0000002?v=4'
      }
    }),
    prisma.user.upsert({
      where: { email: 'chloe@example.com' },
      update: {},
      create: {
        email: 'chloe@example.com',
        name: 'Chloe Wave',
        image: 'https://avatars.githubusercontent.com/u/0000003?v=4'
      }
    })
  ]);

  const locations = await prisma.$transaction([
    prisma.location.upsert({
      where: { id: 'croyde-bay-stage' },
      update: {},
      create: {
        id: 'croyde-bay-stage',
        name: 'Croyde Bay Beach Stage',
        latitude: 51.130985,
        longitude: -4.240429,
        capacity: 500,
        indoor: false,
        facilities: ['toilets', 'food', 'bar']
      }
    }),
    prisma.location.upsert({
      where: { id: 'croyde-village-hall' },
      update: {},
      create: {
        id: 'croyde-village-hall',
        name: 'Croyde Village Hall',
        latitude: 51.12919,
        longitude: -4.23154,
        capacity: 200,
        indoor: true,
        facilities: ['toilets', 'food']
      }
    }),
    prisma.location.upsert({
      where: { id: 'exeter-quay' },
      update: {},
      create: {
        id: 'exeter-quay',
        name: 'Exeter Quay Amphitheatre',
        latitude: 50.718412,
        longitude: -3.52798,
        indoor: false,
        capacity: 800,
        facilities: ['toilets', 'bar', 'food']
      }
    }),
    prisma.location.upsert({
      where: { id: 'bristol-harbour' },
      update: {},
      create: {
        id: 'bristol-harbour',
        name: 'Bristol Harbour Amphitheatre',
        latitude: 51.450167,
        longitude: -2.59845,
        indoor: false,
        capacity: 1200,
        facilities: ['toilets', 'food', 'bar']
      }
    }),
    prisma.location.upsert({
      where: { id: 'manchester-arena' },
      update: {},
      create: {
        id: 'manchester-arena',
        name: 'Manchester Craft Collective',
        latitude: 53.484,
        longitude: -2.242,
        indoor: true,
        capacity: 300,
        facilities: ['toilets', 'food']
      }
    })
  ]);

  const events = await prisma.$transaction([
    prisma.event.upsert({
      where: { id: 'croyde-weekend-live' },
      update: {},
      create: {
        id: 'croyde-weekend-live',
        name: 'Croyde Weekend Sessions',
        description:
          'Sunset live music on the beach with local artists. Bring blankets and enjoy the surf vibes.',
        hostId: alice.id,
        locationId: 'croyde-bay-stage',
        startTime: addDays(now, 3),
        endTime: addDays(addHours(now, 3), 3),
        capacity: 400,
        ticketCostGBP: 15,
        type: EventType.LIVE_MUSIC
      }
    }),
    prisma.event.upsert({
      where: { id: 'croyde-craft' },
      update: {},
      create: {
        id: 'croyde-craft',
        name: 'Coastal Crafts Workshop',
        description:
          'Hands-on crafting inspired by the coast. All materials provided, hosted in the village hall.',
        hostId: bob.id,
        locationId: 'croyde-village-hall',
        startTime: addDays(now, 5),
        endTime: addDays(addHours(now, 4), 5),
        type: EventType.CRAFT,
        capacity: 30,
        ticketCostGBP: 25
      }
    }),
    prisma.event.upsert({
      where: { id: 'exeter-food' },
      update: {},
      create: {
        id: 'exeter-food',
        name: 'Exeter Quay Street Food Market',
        description: 'Local traders serving flavours from around the world on the quay.',
        hostId: alice.id,
        locationId: 'exeter-quay',
        startTime: addDays(now, 10),
        endTime: addDays(addHours(now, 6), 10),
        type: EventType.FOOD_DRINK,
        capacity: 600
      }
    }),
    prisma.event.upsert({
      where: { id: 'bristol-theatre' },
      update: {},
      create: {
        id: 'bristol-theatre',
        name: 'Harbour Lights Theatre Night',
        description: 'Open-air theatre with Bristol Performing Arts.',
        hostId: chloe.id,
        locationId: 'bristol-harbour',
        startTime: addDays(now, -2),
        endTime: addHours(addDays(now, -2), 2),
        type: EventType.THEATRE
      }
    }),
    prisma.event.upsert({
      where: { id: 'manchester-sports' },
      update: {},
      create: {
        id: 'manchester-sports',
        name: 'Manchester Social Run',
        description: '5k community run followed by brunch.',
        hostId: bob.id,
        locationId: 'manchester-arena',
        startTime: addDays(now, 1),
        endTime: addHours(addDays(now, 1), 2),
        type: EventType.SPORTS
      }
    }),
    prisma.event.upsert({
      where: { id: 'croyde-past-music' },
      update: {},
      create: {
        id: 'croyde-past-music',
        name: 'Sunrise Acoustic Chill',
        description: 'An intimate dawn performance from local acoustic artists.',
        hostId: alice.id,
        locationId: 'croyde-bay-stage',
        startTime: subDays(now, 2),
        endTime: addHours(subDays(now, 2), 2),
        type: EventType.LIVE_MUSIC
      }
    })
  ]);

  await prisma.attendance.upsert({
    where: {
      userId_eventId: {
        userId: bob.id,
        eventId: 'croyde-weekend-live'
      }
    },
    update: {},
    create: {
      userId: bob.id,
      eventId: 'croyde-weekend-live'
    }
  });

  await prisma.attendance.upsert({
    where: {
      userId_eventId: {
        userId: chloe.id,
        eventId: 'croyde-weekend-live'
      }
    },
    update: {},
    create: {
      userId: chloe.id,
      eventId: 'croyde-weekend-live'
    }
  });

  console.log(`Seeded ${[alice, bob, chloe].length} users, ${locations.length} locations, ${events.length} events.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
