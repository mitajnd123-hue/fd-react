import Image from 'next/image';
type Props = {
  title: string;
  images: string[];
  extraClass?: string;
};

export default function BoxedBgCategory({
  title,
  images,
  extraClass = "",
}: Props) {
  return (
    <div className="col-lg-4">
      <h5 className="mb-2">{title}</h5>

      <div className={`_dm-boxbg__img-container d-flex flex-wrap ${extraClass}`}>
        {images.map((src, index) => (
          <a
            key={index}
            href="#"
            className="_dm-boxbg__thumb ratio ratio-16x9"
          >
            <Image
              className="img-responsive"
              src={src}
              alt="Background Image"
              width={320}
              height={180}
              loading="lazy"
            />
          </a>
        ))}
      </div>
    </div>
  );
}
