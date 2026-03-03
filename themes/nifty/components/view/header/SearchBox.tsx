import { useTranslations } from 'next-intl';

export default function SearchBox() {
  const t = useTranslations();

  return (
    <div className="header-searchbox">
      <label
        htmlFor="header-search-input"
        className="header__btn d-md-none btn btn-icon rounded-pill shadow-none border-0 btn-sm"
      >
        <i className="psi-magnifi-glass"></i>
      </label>

      <form className="searchbox searchbox--auto-expand searchbox--hide-btn input-group">
        <input
          id="header-search-input"
          className="searchbox__input form-control bg-transparent"
          type="search"
          placeholder={`${t('common.search')} . . .`}
        />
        <div className="searchbox__backdrop">
          <button
            className="searchbox__btn header__btn btn btn-icon rounded shadow-none border-0 btn-sm"
            type="button"
          >
            <i className="pli-magnifi-glass"></i>
          </button>
        </div>
      </form>
    </div>
  );
}
