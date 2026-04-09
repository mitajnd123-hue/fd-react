'use client';

export default function Document() {
  return (
    <div className="content__boxed">
      <div className="content__wrap">
        <iframe
          src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/api/document`}
          title="Document"
          style={{ width: '100%', height: '100vh', border: 'none' }}
        />
      </div>
    </div>
  );
}
