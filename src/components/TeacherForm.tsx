import React from "react";

interface TeacherFormProps {
  teacher?: {
    id: string;
    name: string;
    [key: string]: any;
  };
  onSubmit: (data: any) => void;
  initialValues?: any;
}

export const TeacherForm: React.FC<TeacherFormProps> = ({ teacher, onSubmit, initialValues }) => {
  const [formData, setFormData] = React.useState(initialValues || {
    time: "s1",
    date: "",
  });
  const [entries, setEntries] = React.useState<{ time: string; date: string }[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.time && formData.date) {
      setEntries([...entries, { time: formData.time, date: formData.date }]);
      setFormData({ time: "s1", date: "" });
    }
  };

  const handleDelete = (index: number) => {
    setEntries(entries.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(entries);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-4 items-end">
        <div>
          <label className="block mb-1 font-medium">Time</label>
          <select
            name="time"
            value={formData.time}
            onChange={handleChange}
            className="border rounded px-3 py-2 w-full"
            required
          >
            <option value="s1">S1</option>
            <option value="s2">S2</option>
            <option value="s3">S3</option>
            <option value="s4">S4</option>
            <option value="s5">S5</option>
            <option value="s6">S6</option>
          </select>
        </div>
        <div>
          <label className="block mb-1 font-medium">Date</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="border rounded px-3 py-2 w-full"
            required
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90"
        >
          Add
        </button>
      </div>
      {entries.length > 0 && (
        <table className="min-w-full border mt-4">
          <thead>
            <tr>
              <th className="border px-4 py-2">Time</th>
              <th className="border px-4 py-2">Date</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, idx) => (
              <tr key={idx}>
                <td className="border px-4 py-2">{entry.time.toUpperCase()}</td>
                <td className="border px-4 py-2">{entry.date}</td>
                <td className="border px-4 py-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(idx)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button
        type="submit"
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        disabled={entries.length === 0}
      >
        Submit
      </button>
    </form>
  );
};
