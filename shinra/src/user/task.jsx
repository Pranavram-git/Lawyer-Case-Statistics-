import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../components/api";

function Task() {

    const navigate = useNavigate();

    const [users, setUsers] = useState([]);

    const [taskName, setTaskName] = useState("");
    const [description, setDescription] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [dueDate, setDueDate] = useState("");

    useEffect(() => {
        getUsers();
    }, []);
    

    // Get all users and animators
    const getUsers = async () => {
        try {
            const response = await API.get("/api/tasks/users", {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            if (response.data.success) {
                setUsers(response.data.data);
            }

        } catch (error) {
            console.log(error);
            alert("Unable to load users");
        }
    };

    // Assign task
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await API.post("/api/tasks/assign", {
                taskName,
                description,
                assignedTo,
                dueDate
            }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            if (response.data.success) {
                alert("Task assigned successfully!");

                setTaskName("");
                setDescription("");
                setAssignedTo("");
                setDueDate("");
            }

        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Task assignment failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow-lg">

                <h1 className="text-3xl font-bold text-center mb-6">
                    Assign Task
                </h1>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="block mb-2 font-semibold">
                            Task Name
                        </label>

                        <input
                            type="text"
                            value={taskName}
                        onChange={(e) => setTaskName(e.target.value)}
                            className="w-full border p-3 rounded-lg"
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-semibold">
                            Description
                        </label>

                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full border p-3 rounded-lg"
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-semibold">
                            Assign To
                        </label>

                        <select
                            value={assignedTo}
                            onChange={(e) => setAssignedTo(e.target.value)}
                            className="w-full border p-3 rounded-lg"
                            required
                        >
                            <option value="">Select Person</option>

                            {users.map((person) => (
                                <option key={person._id} value={person._id}>
                                    {person.name} ({person.role})
                                </option>
                            ))}

                        </select>
                    </div>

                    <div>
                        <label className="block mb-2 font-semibold">
                            Due Date
                        </label>

                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-full border p-3 rounded-lg"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700"
                    >
                        Assign Task
                    </button>

                </form>

                <button
                    onClick={() => navigate(-1)}
                    className="w-full mt-4 bg-gray-500 text-white p-3 rounded-lg"
                >
                    Back
                </button>

            </div>

        </div>
    );
}

export default Task;
