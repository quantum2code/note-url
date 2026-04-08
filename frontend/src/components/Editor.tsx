import React from "react";

type EditorProps = {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
};

const Editor = ({ value, onChange, onClear }: EditorProps) => {
  return (
    <div className="">
      <textarea
        className="w-full outline-0"
        placeholder="Write your note here..."
        rows={12}
        value={value}
        onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) =>
          onChange(event.target.value)
        }
      />
      {/* <div className="">
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Clear note
        </button>
      </div> */}
    </div>
  );
};

export default Editor;
