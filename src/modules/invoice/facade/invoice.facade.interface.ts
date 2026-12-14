import {
  FindInvoiceUseCaseInputDTO,
  FindInvoiceUseCaseOutputDTO,
} from "../usecase/find-invoice/find-invoice.usecase.dto";
import {
  GenerateInvoiceUseCaseInputDto,
  GenerateInvoiceUseCaseOutputDto,
} from "../usecase/generate-invoice/generate-invoice.usecase.dto";

export type GenerateInvoiceFacadeInputDto = GenerateInvoiceUseCaseInputDto;
export type GenerateInvoiceFacadeOutputDto = GenerateInvoiceUseCaseOutputDto;
export type FindInvoiceFacadeInputDto = FindInvoiceUseCaseInputDTO;
export type FindInvoiceFacadeOutputDto = FindInvoiceUseCaseOutputDTO;

export default interface InvoiceFacadeInterface {
  generate(
    input: GenerateInvoiceFacadeInputDto
  ): Promise<GenerateInvoiceFacadeOutputDto>;
  find(input: FindInvoiceFacadeInputDto): Promise<FindInvoiceFacadeOutputDto>;
}
