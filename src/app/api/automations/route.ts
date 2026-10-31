import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { action, payload } = await req.json();

    switch (action) {
      // 1. Meal Planner -> Groceries
      case 'meal-to-groceries': {
        const { dayOfWeek } = payload;
        const meals = await prisma.mealItem.findMany({
          where: dayOfWeek ? { dayOfWeek } : undefined,
        });

        const addedItems: string[] = [];
        for (const meal of meals) {
          try {
            const ingredients: string[] = JSON.parse(meal.ingredientsJson || '[]');
            for (const ing of ingredients) {
              const trimmed = ing.trim();
              if (!trimmed) continue;
              const existing = await prisma.groceryItem.findFirst({
                where: { name: trimmed },
              });
              if (!existing) {
                await prisma.groceryItem.create({
                  data: {
                    name: trimmed,
                    category: 'Ingredients',
                    quantity: '1 unit',
                    price: 4.5,
                    checked: false,
                  },
                });
                addedItems.push(trimmed);
              }
            }
          } catch (e) {}
        }
        return NextResponse.json({
          success: true,
          action,
          addedCount: addedItems.length,
          addedItems,
        });
      }

      // 2. Groceries -> Money Organizer Checkout
      case 'grocery-checkout': {
        const checkedItems = await prisma.groceryItem.findMany({
          where: { checked: true },
        });

        if (checkedItems.length === 0) {
          return NextResponse.json(
            { error: 'No checked grocery items to checkout' },
            { status: 400 }
          );
        }

        const totalCost = checkedItems.reduce((acc, it) => acc + (it.price || 0), 0);
        const itemNames = checkedItems.map((i) => i.name).join(', ');

        // Create expense in FinanceTransaction
        const transaction = await prisma.financeTransaction.create({
          data: {
            title: `Groceries Checkout (${checkedItems.length} items)`,
            amount: parseFloat(totalCost.toFixed(2)),
            type: 'expense',
            category: 'Groceries',
            date: new Date().toISOString().split('T')[0],
          },
        });

        // Delete checked items from Groceries
        await prisma.groceryItem.deleteMany({
          where: { checked: true },
        });

        return NextResponse.json({
          success: true,
          action,
          totalCost,
          transaction,
          checkedCount: checkedItems.length,
        });
      }

      // 3. Wish List -> Money Organizer & Achievement
      case 'wishlist-purchase': {
        const { itemId } = payload;
        if (!itemId) {
          return NextResponse.json({ error: 'itemId is required' }, { status: 400 });
        }

        const wishItem = await prisma.wishlistItem.findUnique({
          where: { id: itemId },
        });

        if (!wishItem) {
          return NextResponse.json({ error: 'Wishlist item not found' }, { status: 404 });
        }

        // Mark purchased
        const updatedWish = await prisma.wishlistItem.update({
          where: { id: itemId },
          data: { purchased: true, savedAmount: wishItem.price },
        });

        // Log expense
        const transaction = await prisma.financeTransaction.create({
          data: {
            title: `Wishlist Purchase: ${wishItem.name}`,
            amount: wishItem.price,
            type: 'expense',
            category: 'Lifestyle',
            date: new Date().toISOString().split('T')[0],
          },
        });

        // Unlock achievement
        const achievement = await prisma.achievement.create({
          data: {
            title: `Wishlist Fulfilled: ${wishItem.name}`,
            category: 'Milestone',
            xp: 500,
            unlockedAt: new Date().toISOString().split('T')[0],
          },
        });

        return NextResponse.json({
          success: true,
          action,
          updatedWish,
          transaction,
          achievement,
        });
      }

      // 4. Pomodoro -> Studies & To-Dos
      case 'pomodoro-log': {
        const { durationMins, mode, linkedModule, linkedItemId } = payload;

        const session = await prisma.pomodoroSession.create({
          data: {
            durationMins: durationMins || 25,
            mode: mode || 'FOCUS',
            linkedModule: linkedModule || null,
            linkedItemId: linkedItemId || null,
          },
        });

        let updatedEntity = null;
        if (linkedModule === 'study' && linkedItemId) {
          const study = await prisma.studySubject.findUnique({
            where: { id: linkedItemId },
          });
          if (study) {
            const addedHours = (durationMins || 25) / 60;
            updatedEntity = await prisma.studySubject.update({
              where: { id: linkedItemId },
              data: {
                hoursLogged: parseFloat((study.hoursLogged + addedHours).toFixed(1)),
              },
            });
          }
        } else if (linkedModule === 'todo' && linkedItemId) {
          const todo = await prisma.todoTask.findUnique({
            where: { id: linkedItemId },
          });
          if (todo) {
            updatedEntity = await prisma.todoTask.update({
              where: { id: linkedItemId },
              data: {
                pomodorosLogged: todo.pomodorosLogged + 1,
              },
            });
          }
        }

        return NextResponse.json({
          success: true,
          action,
          session,
          updatedEntity,
        });
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Automation failed' },
      { status: 500 }
    );
  }
}

