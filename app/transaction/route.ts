import { Transaction, transactionSchema } from "@/src/model/transaction";
import { NextResponse } from "next/server";
import crypto from 'crypto'

const transactions:Transaction[] = []

export const POST = async (req:Request) => {
    const body = await req.json()

    const result = transactionSchema.omit({date:true,id:true}).safeParse(body)

    if(!result.success) return NextResponse.json({error: 'Invalid data'},{status:400})

    const { amount, description } = result.data

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const formattedDate = `${year}/${month}/${day}`;

    const transaction = {
        id: crypto.randomUUID().toString(),
        amount: Number(amount),
        date: formattedDate,
        description: description as string
    } as Transaction

    transactions.push(transaction)

    return NextResponse.json(transaction,{status: 201})
}

export const GET = async () => {
    return NextResponse.json(transactions)
}