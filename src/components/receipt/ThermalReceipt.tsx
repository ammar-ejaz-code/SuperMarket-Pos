"use client";

import React, { useRef } from "react";
import { IOrder } from "@/types";
import { BarcodeSvg } from "@/components/common/BarcodeSvg";
import { Printer, CheckCircle, X } from "lucide-react";

interface ThermalReceiptProps {
  order: IOrder;
  onClose?: () => void;
  autoPrint?: boolean;
}

export function ThermalReceipt({ order, onClose, autoPrint = false }: ThermalReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  React.useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  const orderDate = new Date(order.createdAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="flex flex-col items-center w-full max-h-[calc(100dvh-2rem)] print:max-h-none">
      {/* Control Actions - Pinned above receipt scroll area, hidden when printing */}
      <div className="print:hidden shrink-0 flex items-center justify-between w-full max-w-[360px] mb-3 bg-slate-900 text-white p-3 rounded-xl shadow-lg border border-slate-700">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-semibold text-sm">Sale Completed</span>
        </div>
        <div className="flex items-center gap-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Close
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold flex items-center gap-1 transition-colors shadow-sm cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Receipt
          </button>
        </div>
      </div>

      {/* Scrollable Thermal Receipt Container */}
      <div className="w-full flex-1 min-h-0 overflow-y-auto scrollbar-none flex justify-center pb-2 print:overflow-visible print:p-0">
        <div
          ref={receiptRef}
          id="thermal-receipt"
          className="w-[340px] h-fit bg-white text-black p-5 font-mono text-xs shadow-2xl rounded-sm border border-slate-200 print:shadow-none print:border-none print:w-full print:p-0 print:m-0"
        >
        {/* Header */}
        <div className="text-center space-y-1">
          <h1 className="text-base font-black tracking-tight uppercase">SUPERMARKET FRESH</h1>
          <p className="text-[11px] text-gray-700">124 Main Boulevard, Metro City</p>
          <p className="text-[10px] text-gray-600">Tel: +1 (555) 019-2831 | GST: 27AABCS1429B1Z</p>
        </div>

        <div className="my-3 border-b border-dashed border-gray-400" />

        {/* Invoice Meta */}
        <div className="space-y-0.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-gray-600">INVOICE:</span>
            <span className="font-bold">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">DATE/TIME:</span>
            <span>{orderDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">CASHIER:</span>
            <span>{order.cashierName}</span>
          </div>
          {order.customerName && order.customerName !== "Walk-in Customer" && (
            <div className="flex justify-between">
              <span className="text-gray-600">CUSTOMER:</span>
              <span>{order.customerName}</span>
            </div>
          )}
        </div>

        <div className="my-3 border-b border-dashed border-gray-400" />

        {/* Items Table */}
        <div>
          <div className="flex justify-between font-bold text-[10px] uppercase text-gray-700 pb-1 border-b border-gray-200">
            <span className="w-[42%]">Item</span>
            <span className="w-[12%] text-center">Qty</span>
            <span className="w-[23%] text-right">Price</span>
            <span className="w-[23%] text-right">Total</span>
          </div>

          <div className="divide-y divide-gray-100 py-1 space-y-1.5">
            {order.items.map((item, idx) => (
              <div key={idx} className="pt-1">
                <div className="font-medium text-[11px] leading-tight truncate">
                  {item.name}
                </div>
                <div className="flex justify-between text-[10px] text-gray-700 mt-0.5">
                  <span className="w-[42%] text-gray-500 truncate">{item.barcode}</span>
                  <span className="w-[12%] text-center">x{item.quantity}</span>
                  <span className="w-[23%] text-right whitespace-nowrap">Rs. {item.unitPrice.toFixed(2)}</span>
                  <span className="w-[23%] text-right font-semibold text-black whitespace-nowrap">
                    Rs. {item.total.toFixed(2)}
                  </span>
                </div>
                {item.discountPercentage > 0 && (
                  <div className="text-[9px] text-emerald-700 italic">
                    Discount ({item.discountPercentage}% applied)
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="my-3 border-b border-dashed border-gray-400" />

        {/* Totals Breakdown */}
        <div className="space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span>Rs. {order.subtotal.toFixed(2)}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Savings / Discount:</span>
              <span>-Rs. {order.discountTotal.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-600">Total Tax / VAT:</span>
            <span>Rs. {order.taxTotal.toFixed(2)}</span>
          </div>
          <div className="my-2 border-b border-gray-900" />
          <div className="flex justify-between text-sm font-black">
            <span>GRAND TOTAL:</span>
            <span>Rs. {order.totalAmount.toFixed(2)}</span>
          </div>
          <div className="my-2 border-b border-gray-900" />
        </div>

        {/* Payment Summary */}
        <div className="space-y-1 text-[11px] bg-gray-50 p-2 rounded">
          <div className="flex justify-between">
            <span className="text-gray-600">Payment Mode:</span>
            <span className="font-semibold">{order.paymentMethod}</span>
          </div>
          {order.paymentMethod === "CASH" && (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600">Cash Received:</span>
                <span>Rs. {order.cashReceived.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900">
                <span>Change Due:</span>
                <span>Rs. {order.changeGiven.toFixed(2)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>Total Items:</span>
            <span>{order.items.reduce((s, i) => s + i.quantity, 0)} units</span>
          </div>
        </div>

        {/* Barcode & Footer */}
        <div className="mt-4 pt-2 text-center space-y-2">
          <BarcodeSvg
            value={order.orderNumber}
            width={190}
            height={38}
            className="text-black"
          />
          <div className="text-[10px] text-gray-600 space-y-0.5">
            <p className="font-semibold">*** THANK YOU FOR SHOPPING WITH US ***</p>
            <p>Exchange valid within 7 days with original receipt.</p>
            <p>Customer Care: care@supermarketfresh.com</p>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
