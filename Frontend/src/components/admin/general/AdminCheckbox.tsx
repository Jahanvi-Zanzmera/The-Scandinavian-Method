import React from "react"

const AdminCheckbox = ({ title, value, handler }: { title: string, value: boolean, handler: (value: boolean) => void }) => (
  <label className="flex max-w-max cursor-pointer gap-10 text-16 text-grey-med">
    <input
      checked={value}
      className="w-20 border-grey-light bg-white checked:bg-blue focus:border-blue focus:bg-white"
      type="checkbox"
      onChange={() => handler(!value)}
    />
    {title}
  </label>
)

export default AdminCheckbox
