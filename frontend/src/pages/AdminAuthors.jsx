
import AdminCatalog from "../components/AdminCatalog";

const fields = [
    {
        name: "name",
        label: "Tên tác giả",
        required: true,
        maxLength: 255
    },
    {
        name: "nationality",
        label: "Quốc tịch",
        maxLength: 100
    },
    {
        name: "birth_date",
        label: "Ngày sinh",
        type: "date"
    },
    {
        name: "biography",
        label: "Tiểu sử",
        type: "textarea"
    }
];

const initialForm = {
    name: "",
    nationality: "",
    birth_date: "",
    biography: ""
};

function AdminAuthors() {

    return (
        <AdminCatalog
            title="Quản lý tác giả"
            endpoint="authors/"
            fields={fields}
            initialForm={initialForm}
        />
    );
}

export default AdminAuthors;
