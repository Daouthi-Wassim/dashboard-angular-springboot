package com.redboost.invoicing.service;

import com.redboost.invoicing.dto.ClientDTO;
import com.redboost.invoicing.model.Client;
import com.redboost.invoicing.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing clients
 */
@Service
@RequiredArgsConstructor
@Transactional
public class ClientService {

    private final ClientRepository clientRepository;

    public List<ClientDTO> getAllClients() {
        return clientRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ClientDTO> getActiveClients() {
        return clientRepository.findByActiveTrue().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ClientDTO getClientById(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found with id: " + id));
        return convertToDTO(client);
    }

    public List<ClientDTO> searchClients(String searchTerm) {
        return clientRepository.searchClients(searchTerm).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ClientDTO createClient(ClientDTO clientDTO) {
        if (clientDTO.getEmail() != null && clientRepository.existsByEmail(clientDTO.getEmail())) {
            throw new RuntimeException("Client with this email already exists");
        }
        if (clientDTO.getTaxId() != null && clientRepository.existsByTaxId(clientDTO.getTaxId())) {
            throw new RuntimeException("Client with this tax ID already exists");
        }

        Client client = convertToEntity(clientDTO);
        Client savedClient = clientRepository.save(client);
        return convertToDTO(savedClient);
    }

    public ClientDTO updateClient(Long id, ClientDTO clientDTO) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client not found with id: " + id));

        client.setType(Client.ClientType.valueOf(clientDTO.getType()));
        client.setName(clientDTO.getName());
        client.setTaxId(clientDTO.getTaxId());
        client.setAddress(clientDTO.getAddress());
        client.setCity(clientDTO.getCity());
        client.setPostalCode(clientDTO.getPostalCode());
        client.setCountry(clientDTO.getCountry());
        client.setPhone(clientDTO.getPhone());
        client.setMobile(clientDTO.getMobile());
        client.setEmail(clientDTO.getEmail());
        client.setContactPerson(clientDTO.getContactPerson());
        client.setNotes(clientDTO.getNotes());
        client.setActive(clientDTO.getActive());

        Client updatedClient = clientRepository.save(client);
        return convertToDTO(updatedClient);
    }

    public void deleteClient(Long id) {
        if (!clientRepository.existsById(id)) {
            throw new RuntimeException("Client not found with id: " + id);
        }
        clientRepository.deleteById(id);
    }

    private ClientDTO convertToDTO(Client client) {
        ClientDTO dto = new ClientDTO();
        dto.setId(client.getId());
        dto.setType(client.getType().name());
        dto.setName(client.getName());
        dto.setTaxId(client.getTaxId());
        dto.setAddress(client.getAddress());
        dto.setCity(client.getCity());
        dto.setPostalCode(client.getPostalCode());
        dto.setCountry(client.getCountry());
        dto.setPhone(client.getPhone());
        dto.setMobile(client.getMobile());
        dto.setEmail(client.getEmail());
        dto.setContactPerson(client.getContactPerson());
        dto.setNotes(client.getNotes());
        dto.setActive(client.getActive());
        return dto;
    }

    private Client convertToEntity(ClientDTO dto) {
        Client client = new Client();
        client.setType(Client.ClientType.valueOf(dto.getType()));
        client.setName(dto.getName());
        client.setTaxId(dto.getTaxId());
        client.setAddress(dto.getAddress());
        client.setCity(dto.getCity());
        client.setPostalCode(dto.getPostalCode());
        client.setCountry(dto.getCountry());
        client.setPhone(dto.getPhone());
        client.setMobile(dto.getMobile());
        client.setEmail(dto.getEmail());
        client.setContactPerson(dto.getContactPerson());
        client.setNotes(dto.getNotes());
        client.setActive(dto.getActive());
        return client;
    }
}
