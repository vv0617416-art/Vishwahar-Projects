from sqlalchemy.orm import Session

from app.models.package import TourPackage
from app.schemas.package import PackageCreate, PackageUpdate


def create_package(package: PackageCreate, db: Session):
    new_package = TourPackage(
        title=package.title,
        destination=package.destination,
        description=package.description,
        duration=package.duration,
        package_price=package.package_price,
        max_capacity=package.max_capacity,
        available_slots=package.available_slots,
        image_url=package.image_url,
    )

    db.add(new_package)
    db.commit()
    db.refresh(new_package)

    return new_package


def get_all_packages(db: Session):
    return db.query(TourPackage).all()


def get_package_by_id(package_id: int, db: Session):
    return (
        db.query(TourPackage)
        .filter(TourPackage.id == package_id)
        .first()
    )


def update_package(package_id: int, package: PackageUpdate, db: Session):
    db_package = (
        db.query(TourPackage)
        .filter(TourPackage.id == package_id)
        .first()
    )

    if db_package is None:
        return None

    update_data = package.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_package, key, value)

    db.commit()
    db.refresh(db_package)

    return db_package


def delete_package(package_id: int, db: Session):
    db_package = (
        db.query(TourPackage)
        .filter(TourPackage.id == package_id)
        .first()
    )

    if db_package is None:
        return None

    db.delete(db_package)
    db.commit()

    return True