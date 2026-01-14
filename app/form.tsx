"use client";

import { Transaction } from "@/src/model/transaction";
import axios from "axios";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import CurrencyInput, {
  CurrencyInputOnChangeValues,
} from "react-currency-input-field";

export const Form = () => {
  const [currentTransaction, setCurrentTransaction] = useState<
    Transaction | undefined
  >(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, control } = useForm<
    Omit<Transaction, "id" | "date">
  >({
    defaultValues: {
      amount: 0,
      description: "",
    },
  });

  const onSubmit = async (value: Omit<Transaction, "id" | "date">) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await axios.post("/transaction", value);
      setCurrentTransaction(data);
    } catch (err) {
      const errorMessage =
        axios.isAxiosError(err) && err.response?.data?.error
          ? err.response.data.error
          : "Failed to create transaction. Please try again.";
      setError(errorMessage);
      console.error("Error creating transaction:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-md mx-auto p-4 sm:p-6 md:p-8">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 w-full"
      >
        <p className="text-2xl font-bold text-center sm:text-left">
          Transaction system
        </p>
        <div className="flex flex-col gap-1">
          <label htmlFor="amount" className="text-sm font-medium text-white">
            Amount
          </label>
          <Controller
            name="amount"
            control={control}
            rules={{ required: true, min: 0.01 }}
            render={({ field: { onChange, value } }) => (
              <CurrencyInput
                id="amount"
                name="amount"
                value={value}
                onValueChange={(
                  _value: string | undefined,
                  _name: string | undefined,
                  values: CurrencyInputOnChangeValues | undefined
                ) => {
                  onChange(values?.float ?? 0);
                }}
                decimalsLimit={2}
                decimalSeparator="."
                groupSeparator=","
                allowNegativeValue={false}
                placeholder="0.00"
                className="border border-gray-300 rounded-md p-2 bg-white text-black w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            )}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="description"
            className="text-sm font-medium text-white"
          >
            Description
          </label>
          <textarea
            placeholder="Enter transaction description"
            {...register("description", { required: true })}
            className="border border-gray-300 rounded-md p-2 bg-white text-black w-full min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="bg-blue-500 text-white rounded-md p-2 font-medium transition-colors duration-200 hover:bg-blue-600 active:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isLoading ? "Submitting..." : "Submit"}
        </button>
      </form>
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
          {error}
        </div>
      )}
      {currentTransaction && (
        <div className="flex flex-col gap-2 p-4 bg-white border border-gray-200 rounded-md shadow-sm">
          <h3 className="text-lg font-semibold mb-2 text-black">
            Transaction Created
          </h3>
          <div className="flex flex-col gap-1 text-sm text-black">
            <p>
              <span className="font-medium">Id:</span> {currentTransaction.id}
            </p>
            <p>
              <span className="font-medium">Amount:</span> $
              {currentTransaction.amount.toFixed(2)}
            </p>
            <p>
              <span className="font-medium">Description:</span>{" "}
              {currentTransaction.description}
            </p>
            <p>
              <span className="font-medium">Date:</span>{" "}
              {currentTransaction.date}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
