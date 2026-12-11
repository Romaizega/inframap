import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface Device {
  id: string;
  name: string;
  ip_address: string | null;
}

interface ContextMenuProps {
  x: number;
  y: number;
  device: Device;
  onClose: () => void;
  onPing: (id:string, name:string) => void
}

const itemClass =
  "rounded px-2 py-1.5 text-left text-sm enabled:cursor-pointer enabled:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40";

export default function ContextMenu({
  x,
  y,
  device,
  onPing,
  onClose,
}: ContextMenuProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleClose = () => {
      onClose();
    };
    window.addEventListener("click", handleClose);
    window.addEventListener("contextmenu", handleClose);
    return () => {
      window.removeEventListener("click", handleClose);
      window.removeEventListener("contextmenu", handleClose);
    };
  }, [onClose]);

  return (
    <div
      style={{ left: x, top: y }}
      className="fixed z-50 rounded-md border border-slate-700 bg-slate-900 p-2 text-slate-200 shadow-lg"
    >
      <div className="mb-2 border-b border-slate-800 px-2 py-1 text-sm font-semibold text-white">
        {device.name}
      </div>

      <div className="flex flex-col gap-1">
        <button
          className={itemClass}
          disabled={!device.ip_address}
          onClick={() =>
            window.open(`http://${device.ip_address}`, "_blank", "noopener")
          }
        >
          Open in browser
        </button>

        <button
          className={itemClass}
          disabled={!device.ip_address}
          onClick={() => (window.location.href = `ssh://${device.ip_address}`)}
        >
          SSH
        </button>

        <button className={itemClass} 
        disabled={!device.ip_address}
        onClick={() => {
          onPing(device.id, device.name);
          onClose()
        }}
        >
          Ping
        </button>

        <button
          className={itemClass}
          onClick={() => navigate(`/devices/${device.id}`)}
        >
          View details
        </button>
      </div>
    </div>
  );
}