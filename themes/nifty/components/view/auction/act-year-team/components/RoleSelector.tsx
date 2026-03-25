import Card from "@/themes/nifty/components/ui-element/Card";
import Select from "@/themes/nifty/components/ui-element/Select";

interface RoleSelectorOption {
  label: string;
  value: string;
}

interface RoleSelectorProps {
  label: string;
  options: RoleSelectorOption[];
  value: string;
  onChange: (value: string) => void;
  color: 'primary' | 'info' | 'warning' | 'danger' | 'success';
  classes: string;
}

export default function RoleSelector({ label, color, options, value, onChange, classes }: RoleSelectorProps) {
  return (
    <Card className="col-12 col-md-6 col-xl-4 gx-3 mt-2 mb-2 shadow-none bg-transparent">
      <div className={`p-2 hover-shadow transition shadow-sm ${classes} border-start border-2 border-${color} rounded-3`}>
        <div className="d-flex align-items-center mb-2 px-2">
          <span className={`text-uppercase small fw-bolder text-${color}`}>
            {label}
          </span>
        </div>

        <div className="input-group input-group-sm p-2">
          <Select
            className="form-select fs-6 small p-2 bg-transparent fw-bold"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          >
            {options.map((opt, idx) => (
              <option key={idx} value={opt.value} className="bg-body text-body fw-bold">
                {opt.label}
              </option>
            ))}
          </Select>
        </div>

        <div className={`mt-2 border-top border-2 border-${color} opacity-25 w-50`} />
      </div>
    </Card>
  );
}
