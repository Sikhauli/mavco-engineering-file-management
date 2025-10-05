import { useState } from "react";
import { Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import { ChevronUpDownIcon } from "@heroicons/react/16/solid";
import { CheckIcon } from "@heroicons/react/20/solid";

export default function ListboxDropdown({ items, name, selectedValue, onChange }) {
  const [selected, setSelected] = useState(null);

  const handleChange = (value) => {
    setSelected(value); 
    onChange(value); 
  };

  return (
    <Listbox value={selected} onChange={handleChange}>
      <Label className="block text-sm font-medium text-gray-900">{name}</Label>
      <div className="relative mt-2">
        <ListboxButton className="grid w-full h-11 cursor-default grid-cols-1 rounded-md bg-white py-1.5 pr-2 pl-3 text-left text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-500 sm:text-sm">
          <span className={`block truncate text-sm ${selected ? "text-gray-900" : "text-gray-400"}`}>
            {selected ? selected : "Select an option"}
          </span>
          <ChevronUpDownIcon aria-hidden="true" className="absolute right-3 top-2.5 size-5 text-gray-500 sm:size-4" />
        </ListboxButton>

        <ListboxOptions className="absolute z-10 max-h-56 w-full overflow-auto rounded-md bg-white py-1 text-base ring-1 shadow-lg ring-black/5 focus:outline-none sm:text-sm">
          {items.map((item, index) => (
            <ListboxOption
              key={index}
              value={item}
              className="group relative cursor-default py-2 pr-9 pl-3 text-gray-900 select-none data-focus:bg-blue-500 data-focus:text-white"
            >
              <span className="block truncate font-normal group-data-selected:font-semibold">{item}</span>
              <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-indigo-600 group-not-data-selected:hidden group-data-focus:text-white">
                <CheckIcon aria-hidden="true" className="size-5" />
              </span>
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}
