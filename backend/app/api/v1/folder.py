from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.api.v1.deps import get_current_user
from app.schemas.folder_schema import FolderCreate, FolderResponse
from app.services.folder_service import FolderService


router = APIRouter(
    prefix="/folders",
    tags=["Folders"],
)


@router.post(
    "",
    response_model=FolderResponse,
)
def create_folder(
    folder: FolderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = FolderService.create_folder(
        db=db,
        name=folder.name,
        owner_id=current_user.id,
        parent_id=folder.parent_id,
    )

    if isinstance(result, dict) and not result["success"]:
        raise HTTPException(
            status_code=404,
            detail=result["error"],
        )

    return result


@router.get(
    "/{folder_id}",
    response_model=FolderResponse,
)
def get_folder(
    folder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    folder = FolderService.get_folder(
        db=db,
        folder_id=folder_id,
        owner_id=current_user.id,
    )

    if not folder:
        raise HTTPException(
            status_code=404,
            detail="Folder not found",
        )

    return folder


@router.get(
    "",
    response_model=list[FolderResponse],
)
def get_children(
    parent_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return FolderService.get_children(
        db=db,
        owner_id=current_user.id,
        parent_id=parent_id,
    )


@router.delete("/{folder_id}")
def delete_folder(
    folder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = FolderService.delete_folder(
        db=db,
        folder_id=folder_id,
        owner_id=current_user.id,
    )

    if not result["success"]:
        raise HTTPException(
            status_code=404,
            detail=result["error"],
        )

    return result