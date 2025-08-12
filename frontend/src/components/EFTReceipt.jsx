import React from "react";
import logo from "../Assets/logo1.jpg";
import { toWords } from "number-to-words";

const EFTReceipt = ({ data, onClose, hideTradeSellerBuyer }) => {
  const companyInfo = {
    name: "Bestway Realty Inc., Brokerage",
    addressLine1: "9889 Markham Road, Suite 201",
    addressLine2: "Markham, Ontario, L6E 0B7",
    phone: "905-209-7500",
  };

  if (!data) {
    return (
      <div className="fixed inset-0 bg-white flex justify-center items-center z-50 p-4">
        <div className="bg-white p-8 rounded-lg max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">No receipt data available.</p>
          <button
            onClick={onClose}
            className="bg-red-500 text-white py-2 px-6 rounded-md hover:bg-red-600"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const {
    eftNumber,
    paidTo,
    trade,
    notes,
    amount,
    seller,
    buyer,
    firstPartyLabel = "Seller",
    secondPartyLabel = "Buyer",
    payTo,
    orderOf,
    note,
  } = data;

  const amountNumber = Number(amount) || 0;

  // Custom function to convert amount to words with cents as fraction
  const convertAmountToWords = (amount) => {
    const dollars = Math.floor(amount);
    const cents = Math.round((amount - dollars) * 100);

    let result = "";

    if (dollars > 0) {
      result =
        toWords(dollars)
          .replace(/,/g, "")
          .split(" ")
          .map(
            (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
          )
          .join(" ") + " Dollars";
    }

    if (cents > 0) {
      if (result) {
        result += " and ";
      }
      result += `${cents}/100`;
    }

    if (!result) {
      result = "Zero Dollars";
    }

    return result + " Only";
  };

  const amountInWords = convertAmountToWords(amountNumber);
  const currentDate = new Date().toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Handle paidTo which can be either a string or an object
  const getPaidToDisplay = () => {
    if (typeof paidTo === "string") {
      return paidTo;
    } else if (paidTo && typeof paidTo === "object") {
      return paidTo.name || "N/A";
    }
    return "N/A";
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-white flex justify-center items-center z-50 p-4">
      <div
        className="bg-white p-8 rounded-lg max-w-4xl w-full relative mx-auto"
        id="receipt-content"
      >
        <style>
          {`
            @media print {
              body * {
                visibility: hidden;
              }
              #receipt-content, #receipt-content * {
                visibility: visible;
              }
              #receipt-content {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                height: auto;
                margin: 0.5in 1in 1in 1in;
                padding: 0;
              }
              .no-print {
                display: none;
              }
              @page {
                margin: 0;
                size: A4;
              }
            }
          `}
        </style>
        <div className="border-2 border-gray-400 p-8">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-start">
              <img src={logo} alt="Bestway Logo" className="h-20 mr-4" />
              <div>
                <h1 className="font-bold text-lg">{companyInfo.name}</h1>
                <p>{companyInfo.addressLine1}</p>
                <p>{companyInfo.addressLine2}</p>
                <p>Phone: {companyInfo.phone}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold">EFT # {eftNumber}</p>
              <p>Date: {currentDate}</p>
            </div>
          </div>

          <div className="mb-4 flex items-start">
            <span className="font-bold pr-2 w-24 flex-shrink-0">Paid To:</span>
            <div>
              <p className="my-0 font-semibold">{getPaidToDisplay()}</p>
            </div>
          </div>

          {/* Only render Trade, First Party, Second Party if NOT hideTradeSellerBuyer */}
          {!hideTradeSellerBuyer && (
            <>
              <div className="mb-2">
                <span className="font-bold w-24 inline-block">Trade:</span>{" "}
                {trade}
              </div>
              <div className="mb-2">
                <span className="font-bold w-24 inline-block">
                  {firstPartyLabel}:
                </span>{" "}
                {seller}
              </div>
              <div className="mb-4">
                <span className="font-bold w-24 inline-block">
                  {secondPartyLabel}:
                </span>{" "}
                {buyer}
              </div>
            </>
          )}

          <div className="mb-2">
            <span className="font-bold w-24 inline-block">Notes:</span> {notes}
          </div>
          <div className="mb-2">
            <span className="font-bold w-24 inline-block">Amount:</span> $
            {amountNumber.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>

          <div className="border-t border-b border-gray-300 py-6">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-bold inline-block w-20">PAY</span>
                <span>{amountInWords}</span>
              </div>
              <div className="text-right">
                <p>Date: {currentDate}</p>
                <p className="font-bold">AMOUNT</p>
                <p className="font-bold">
                  *$
                  {amountNumber.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>
            <div className="mt-4 flex">
              <div className="font-bold w-20 flex-shrink-0">
                <p>TO THE</p>
                <p>ORDER</p>
                <p>OF</p>
                <p>NOTE</p>
              </div>
              <div className="flex-1">
                <p>{payTo}</p>
                <p>{orderOf?.address}</p>
                <p>{orderOf?.cityProvincePostal}</p>
                <p>{note}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end space-x-4 mt-6 no-print">
          <button
            onClick={handlePrint}
            className="bg-blue-600 text-white py-2 px-6 rounded-md hover:bg-blue-700"
          >
            Print
          </button>
          <button
            onClick={onClose}
            className="bg-red-500 text-white py-2 px-6 rounded-md hover:bg-red-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EFTReceipt;
