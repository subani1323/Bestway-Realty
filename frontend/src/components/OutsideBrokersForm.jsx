import React, { useRef, useState, useEffect } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import { handlePhoneNumberChange } from "../utils/phoneUtils";

const OutsideBrokersForm = ({
  outsideBrokers,
  setOutsideBrokers,
  broker,
  setBroker,
  selectedBrokerType,
  setSelectedBrokerType,
  editingBrokerIndex,
  setEditingBrokerIndex,
  showDeleteBrokerConfirm,
  setShowDeleteBrokerConfirm,
  brokerToDelete,
  setBrokerToDelete,
  handleBrokerInputChange,
  handleBrokerTypeSelect,
  handleBrokerSubmit,
  handleBrokerEdit,
  handleBrokerDelete,
  confirmDeleteBroker,
  cancelDeleteBroker,
  goToNextSection,
  goToPreviousSection,
  listingNumber,
  weManage,
  dealType,
}) => {
  // Debug outsideBrokers prop changes
  useEffect(() => {
    console.log(
      "OutsideBrokersForm received new outsideBrokers prop:",
      outsideBrokers
    );
  }, [outsideBrokers]);

  // Populate form when editing a broker
  useEffect(() => {
    if (editingBrokerIndex !== null && outsideBrokers[editingBrokerIndex]) {
      const brokerToEdit = outsideBrokers[editingBrokerIndex];
      const brokerType = brokerToEdit.type || "";
      setBroker({
        type: brokerType,
        firstName: brokerToEdit.firstName || "",
        lastName: brokerToEdit.lastName || "",
        company: brokerToEdit.company || "",
        email: brokerToEdit.email || "",
        payBroker: brokerToEdit.payBroker || "No",
        end: brokerType === "Listing Broker" ? "Listing End" : "Selling End",
        primaryPhone: brokerToEdit.primaryPhone || "",
        chargedHST: brokerToEdit.chargedHST || "Yes",
        address: brokerToEdit.address || "",
      });
      setSelectedBrokerType(brokerType);
    }
  }, [editingBrokerIndex, outsideBrokers]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const formData = {
      type: selectedBrokerType,
      firstName: broker.firstName || "",
      lastName: broker.lastName || "",
      company: broker.company || "",
      email: broker.email || "",
      payBroker: broker.payBroker || "No",
      end:
        selectedBrokerType === "Listing Broker" ? "Listing End" : "Selling End",
      primaryPhone: broker.primaryPhone || "",
      chargedHST: broker.chargedHST || "Yes",
      address: broker.address || "",
    };

    console.log("OutsideBrokersForm handleFormSubmit called");
    console.log("Current outside brokers:", outsideBrokers);
    console.log("Form data:", formData);
    console.log("Editing index:", editingBrokerIndex);

    if (editingBrokerIndex !== null) {
      const updatedBrokers = [...outsideBrokers];
      updatedBrokers[editingBrokerIndex] = formData;
      console.log(
        "Updating broker at index",
        editingBrokerIndex,
        ":",
        updatedBrokers
      );
      setOutsideBrokers(updatedBrokers);
      setEditingBrokerIndex(null);
    } else {
      const newBrokers = [...outsideBrokers, formData];
      console.log("Adding new broker. New brokers array:", newBrokers);
      setOutsideBrokers(newBrokers);
    }

    // Reset form
    setBroker({
      type: "",
      firstName: "",
      lastName: "",
      company: "",
      email: "",
      payBroker: "No",
      end: "Listing End",
      primaryPhone: "",
      chargedHST: "Yes",
      address: "",
    });
    setSelectedBrokerType("");
  };

  // Simple broker type selection handler
  const handleLocalBrokerTypeSelect = (type) => {
    setSelectedBrokerType(type);
    setBroker((prev) => ({
      ...prev,
      type: type,
      end: type === "Listing Broker" ? "Listing End" : "Selling End",
    }));
  };

  const handleAddNew = () => {
    // First, add the current broker data to the table if it's valid
    if (broker.firstName && broker.lastName && selectedBrokerType) {
      const newBroker = {
        ...broker,
        type: selectedBrokerType,
        end:
          selectedBrokerType === "Listing Broker"
            ? "Listing End"
            : "Selling End",
      };
      setOutsideBrokers([...outsideBrokers, newBroker]);
    }

    // Reset form
    setEditingBrokerIndex(null);
    setSelectedBrokerType("");
    setBroker({
      type: "",
      firstName: "",
      lastName: "",
      company: "",
      email: "",
      payBroker: "No",
      end: "Listing End",
      primaryPhone: "",
      chargedHST: "Yes",
      address: "",
    });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-6">Outside Brokers Information</h2>

      <div className="mb-6">
        <h3 className="font-medium text-gray-700 text-lg mb-2">
          Select Broker Type
        </h3>
        <div className="flex flex-wrap gap-3">
          {["Listing Broker", "Cooperating Broker"].map((type) => (
            <div key={type} className="flex items-center">
              <input
                type="radio"
                id={`broker-type-${type}`}
                name="brokerType"
                checked={selectedBrokerType === type}
                onChange={() => handleLocalBrokerTypeSelect(type)}
                className="mr-2"
              />
              <label
                htmlFor={`broker-type-${type}`}
                className="text-sm font-medium text-gray-700"
              >
                {type}
              </label>
            </div>
          ))}
        </div>
      </div>
      {selectedBrokerType && (
        <form
          onSubmit={handleFormSubmit}
          className="space-y-4 p-4 border rounded-lg"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <input
                type="text"
                name="type"
                defaultValue={selectedBrokerType}
                readOnly
                className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pay Broker
              </label>
              <select
                name="payBroker"
                value={broker.payBroker}
                onChange={handleBrokerInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End
              </label>
              <input
                type="text"
                name="end"
                value={
                  selectedBrokerType === "Listing Broker"
                    ? "Listing End"
                    : "Selling End"
                }
                readOnly
                className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                value={broker.firstName || ""}
                onChange={handleBrokerInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={broker.lastName || ""}
                onChange={handleBrokerInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company
            </label>
            <input
              type="text"
              name="company"
              value={broker.company || ""}
              onChange={handleBrokerInputChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={broker.email || ""}
              onChange={handleBrokerInputChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Phone Number
              </label>
              <input
                type="tel"
                name="primaryPhone"
                value={broker.primaryPhone || ""}
                onChange={(e) => handlePhoneNumberChange(e, setBroker)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Charged HST
              </label>
              <select
                name="chargedHST"
                value={broker.chargedHST}
                onChange={handleBrokerInputChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              type="text"
              name="address"
              value={broker.address || ""}
              onChange={handleBrokerInputChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-700 focus:ring-blue-700 sm:text-sm"
            />
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={handleAddNew}
              className="inline-flex justify-center rounded-md border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:ring-offset-2"
            >
              Add New
            </button>
            <button
              type="submit"
              className="inline-flex justify-center rounded-md border border-transparent bg-yellow-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:ring-offset-2"
            >
              {editingBrokerIndex !== null ? "Update Broker" : "Add Broker"}
            </button>
          </div>
        </form>
      )}

      {/* Outside Brokers Table */}
      {outsideBrokers.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Added Outside Brokers</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 border-b text-left">Type</th>
                  <th className="px-4 py-2 border-b text-left">First Name</th>
                  <th className="px-4 py-2 border-b text-left">Last Name</th>
                  <th className="px-4 py-2 border-b text-left">Company</th>
                  <th className="px-4 py-2 border-b text-left">End</th>
                  <th className="px-4 py-2 border-b text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {outsideBrokers.map((broker, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border-b">{broker.type || "-"}</td>
                    <td className="px-4 py-2 border-b">
                      {broker.firstName || "-"}
                    </td>
                    <td className="px-4 py-2 border-b">
                      {broker.lastName || "-"}
                    </td>
                    <td className="px-4 py-2 border-b">
                      {broker.company || "-"}
                    </td>
                    <td className="px-4 py-2 border-b">{broker.end || "-"}</td>
                    <td className="px-4 py-2 border-b text-center">
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => handleBrokerEdit(index)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleBrokerDelete(index)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteBrokerConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Confirm Delete</h3>
            <p className="mb-6">Are you sure you want to delete this broker?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={cancelDeleteBroker}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteBroker}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={goToPreviousSection}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={goToNextSection}
          className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default OutsideBrokersForm;
